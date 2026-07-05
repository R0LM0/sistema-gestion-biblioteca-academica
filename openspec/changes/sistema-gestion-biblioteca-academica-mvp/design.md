# Design: Sistema de Gestión de Biblioteca Académica (MVP)

## Technical Approach

Greenfield Next.js 15 App Router on Vercel (Node runtime). Thin REST Route Handlers in `src/app/api/**/route.ts` delegate to domain services in `src/server/services/`. Prisma + Neon PostgreSQL persist data. JWT is stored client-side in `localStorage` under `biblioteca-token`, sent as `Authorization: Bearer`, and verified server-side by `withAuth`/`withRole`. Loan creation and return run inside Prisma `$transaction` to keep copy status and loan state consistent.

## Architecture Decisions

| Decision | Choice | Alternatives | Rationale |
|---|---|---|---|
| Backend style | Route Handlers + services | Server Actions | Matches the PRD endpoint list; clear HTTP contract and MVC boundary. |
| Token storage | `localStorage` JWT | HttpOnly cookie | Simpler greenfield MVP; migrate to cookie post-MVP. |
| Database | Prisma + Neon PostgreSQL | Drizzle/Supabase | Enums and indexes fit the spec; use pooled `DATABASE_URL` plus `DIRECT_URL` for migrations. |
| Components | Server-first | Client-first | Aligns with Next.js 15 / React 19 defaults. |
| Styling | Tailwind CSS v4 | CSS Modules | CSS-based config matches the chosen stack. |
| Book deactivation guard | 409 conflict if active loans | Cascade returns or force-deactivate | Preserves data integrity and matches the PRD scenario. |
| Test database | Mocked Prisma for unit; Neon test schema for integration | SQLite for both | Unit tests stay fast and isolated; integration tests verify real SQL behavior. |

## Data Flow

```
Browser ──apiClient+JWT──▶ Route Handler ──▶ Controller ──▶ Service ──▶ Prisma ──▶ Neon
                               │                                              │
                               └────────── withAuth / withRole ───────────────┘
```

Login stores the JWT under `biblioteca-token`. `withAuth` attaches `userId` and `role`; `withRole` rejects unauthorized roles.

### Loan creation sequence

```
Librarian ──POST /api/loans──▶ withRole(A,B)
                                    │
                                    ▼
                           LoanService.create(userId, copyId)
                                    │
              ┌─────────────────────┼─────────────────────┐
              ▼                     ▼                     ▼
       verify active user    active loans < 3      copy == DISPONIBLE
              │                     │                     │
              └─────────────────────┼─────────────────────┘
                                    ▼
                         Prisma $transaction
                                    │
              ┌─────────────────────┴─────────────────────┐
              ▼                                           ▼
       create Loan (dueDate = now + 7d)         BookCopy.status = PRESTADO
```

### Return sequence

```
Librarian ──POST /api/loans/:id/return──▶ withRole(A,B)
                                               │
                                               ▼
                                  LoanService.return(loanId)
                                               │
                                               ▼
                                  Prisma $transaction
                                               │
              ┌────────────────────────────────┼────────────────────────────────┐
              ▼                                ▼                                ▼
       set returnDate = now          status = returnDate > dueDate
       copy.status = DISPONIBLE               ? DEVUELTO_TARDE
                                               : DEVUELTO
```

Active loans whose `dueDate` has passed are reported as `VENCIDO` by query logic (status remains `ACTIVO` until returned).

## File Changes

| File | Action | Description |
|---|---|---|
| `package.json` | Create | Next.js 15, React 19, Prisma, Tailwind v4, bcrypt, JWT, Zod 4, Vitest. |
| `prisma/schema.prisma` | Create | Six models + enums/indexes. |
| `src/server/{config,services,controllers,validators,middleware}/*.ts` | Create | Prisma singleton, domain services, controllers, Zod schemas, guards, errors. |
| `src/app/api/**/route.ts`, `src/middleware.ts` | Create | REST endpoints, Edge redirect. |
| `src/app/**/page.tsx` | Create | Login, dashboard, catalog, CRUD, loans, my-loans. |
| `src/components/**/*.tsx` | Create | Button, Input, Table, Modal, Toast, EmptyState. |
| `src/lib/apiClient.ts`, `src/hooks/useAuth.ts` | Create | Same-origin fetch wrapper and auth context with localStorage sync. |
| `vitest.config.ts` | Create | Vitest config. |

## Interfaces / Contracts

### Prisma Schema

```prisma
enum Role { ADMIN BIBLIOTECARIO ESTUDIANTE }
enum BookCopyStatus { DISPONIBLE PRESTADO DAÑADO PERDIDO }
enum LoanStatus { ACTIVO DEVUELTO DEVUELTO_TARDE VENCIDO }

model User {
  id           String @id @default(uuid())
  email        String @unique
  passwordHash String
  name         String
  role         Role
  isActive     Boolean @default(true)
  loans        Loan[]
  @@index([role, isActive])
}

model Author {
  id    String @id @default(uuid())
  name  String @unique
  bio   String?
  books Book[]
}

model Category {
  id          String @id @default(uuid())
  name        String @unique
  description String?
  books       Book[]
}

model Book {
  id          String @id @default(uuid())
  isbn        String @unique
  title       String
  description String?
  publishedYear Int?
  isActive    Boolean @default(true)
  authorId    String
  categoryId  String
  author      Author @relation(fields: [authorId], references: [id])
  category    Category @relation(fields: [categoryId], references: [id])
  copies      BookCopy[]
  @@index([title])
}

model BookCopy {
  id      String @id @default(uuid())
  code    String @unique
  status  BookCopyStatus @default(DISPONIBLE)
  condition String?
  bookId  String
  book    Book @relation(fields: [bookId], references: [id], onDelete: Cascade)
  loans   Loan[]
  @@index([status])
}

model Loan {
  id          String @id @default(uuid())
  userId      String
  bookCopyId  String
  loanDate    DateTime @default(now())
  dueDate     DateTime
  returnDate  DateTime?
  status      LoanStatus @default(ACTIVO)
  user        User @relation(fields: [userId], references: [id])
  bookCopy    BookCopy @relation(fields: [bookCopyId], references: [id])
  @@index([userId, status])
  @@index([bookCopyId])
  @@index([dueDate])
}
```

### API Route Map

| Route | Auth | Roles (A=ADMIN, B=BIBLIOTECARIO) |
|---|---|---|
| `POST /api/auth/{register,login,logout}` | No / Yes | Any |
| `GET /api/auth/me` | Yes | Any |
| `GET/POST /api/users`, `GET/PATCH/DELETE /api/users/[id]` | Yes | A |
| `PATCH /api/users/[id]/status` | Yes | A |
| `GET/POST /api/authors`, `GET/PATCH/DELETE /api/authors/[id]` | Yes | Any / A,B |
| `GET/POST /api/categories`, `GET/PATCH/DELETE /api/categories/[id]` | Yes | Any / A,B |
| `GET/POST /api/books`, `GET/PATCH/DELETE /api/books/[id]` | Yes | Any / A,B |
| `PATCH /api/books/[id]/status` | Yes | A,B |
| `GET/POST /api/book-copies`, `GET/PATCH/DELETE /api/book-copies/[id]` | Yes | Any / A,B |
| `PATCH /api/book-copies/[id]/status` | Yes | A,B |
| `GET/POST /api/loans`, `POST /api/loans/[id]/return` | Yes | A,B |
| `GET /api/loans/my-loans` | Yes | Any |
| `GET /api/dashboard/summary` | Yes | A,B |

### Errors

`AppError` carries `statusCode` and `message`. Maps to 400 inactive user/self-lockout, 401 missing/invalid token, 403 wrong role/inactive login, 409 conflict, 500 unexpected.

## Testing Strategy

| Layer | What to Test | Approach |
|---|---|---|
| Unit | Services: auth, user, loan eligibility, dashboard aggregation | Vitest + mocked Prisma client. |
| Integration | Route handlers with `NextRequest` | Vitest + dedicated Neon/PostgreSQL test schema; reset per run. |
| E2E | Login → catalog → loan → return → my-loans | Playwright post-MVP. |

## Migration / Rollout

Greenfield — no data migration. Create a Neon project, set `DATABASE_URL` (pooled) and `DIRECT_URL` (direct), run `prisma migrate dev --name init`, seed users, and deploy chained PR slices to Vercel. Rollback via migration revert or previous Vercel build. Docs and `.env.example` are created alongside code.

## Open Questions

None.
