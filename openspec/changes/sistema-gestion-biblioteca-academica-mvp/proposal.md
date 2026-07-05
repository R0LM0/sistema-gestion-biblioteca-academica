# Proposal: Sistema de Gestión de Biblioteca Académica (MVP)

## Intent

Build a greenfield full-stack MVP for an academic library. Admins and librarians manage users, authors, categories, books, copies, and loans; students browse the catalog and view their own loans. Replace manual/spreadsheet workflows with a single source of truth and enforce domain rules such as unique ISBN/copy codes, a 3-active-loan student limit, and atomic loan/return transactions.

## Scope

### In Scope
- Auth (register/login/me/logout) with JWT stored in `localStorage`; role-based guards.
- User CRUD + status/role; self-service "me" endpoint.
- Author/Category CRUD with duplicate prevention.
- Book CRUD + search + active/inactive status; linked authors and categories.
- BookCopy CRUD per book with unique code and statuses.
- Loan/return flow using atomic Prisma transactions and overdue detection.
- Dashboard KPIs (active loans, overdue loans, available copies).
- Responsive Next.js frontend with role-based navigation.
- Vitest tests for services and key route handlers.
- README + `docs/` with Mermaid diagrams and local/deploy guides.

### Out of Scope
- Real-time notifications, reservations/holds, fines/payments, multi-branch support, bulk import, reporting beyond dashboard KPIs.

## Capabilities

> Contract for the specs phase. Each new capability becomes `openspec/specs/<name>/spec.md`.

### New Capabilities
- `auth`: register, login, me, logout, JWT creation/validation, route guards.
- `user-management`: users CRUD, roles, active/inactive status.
- `author-management`: authors CRUD, duplicate-name control.
- `category-management`: categories CRUD, duplicate-name control.
- `book-catalog`: books CRUD, catalog search, active/inactive status, author/category links.
- `copy-inventory`: unique copy codes, copy statuses (`DISPONIBLE`, `PRESTADO`, etc.).
- `loan-lifecycle`: create/return loans atomically, 7-day due dates, max 3 active student loans.
- `dashboard`: summary KPIs for library activity.
- `shared-client`: `apiClient`, JWT storage, route guards, reusable UI components.
- `documentation`: README, `.env.example`, Mermaid diagrams, install/deploy guides.

### Modified Capabilities
- None.

## Approach

Greenfield Next.js 15 App Router app deployed on Vercel (Node runtime) with Prisma + Neon PostgreSQL. REST Route Handlers in `src/app/api/**/route.ts` stay thin and delegate to `src/server/services/`. Domain rules live in services; input validation uses Zod 4; errors use `AppError` + `handleError`. JWT is stored client-side in `localStorage` and verified server-side via `withAuth`/`withRole`. React 19 Server Components are the default; Client Components are used only for interactivity. Tailwind CSS v4 provides responsive styling. Delivery is sliced into chained PRs to respect the 400-line review budget.

## Affected Areas

| Area | Impact | Description |
|------|--------|-------------|
| `package.json` + lockfile | New | Next.js 15, React 19, Prisma, Tailwind v4, bcrypt, JWT, Zod 4, Vitest. |
| `prisma/schema.prisma` | New | `User`, `Author`, `Category`, `Book`, `BookCopy`, `Loan` + enums. |
| `src/server/` | New | Services, controllers, validators, middleware, errors. |
| `src/app/api/**/route.ts` | New | REST endpoints for auth, users, authors, categories, books, copies, loans, dashboard, health. |
| `src/app/` | New | Pages, layouts, loading/error states, route guards. |
| `src/components/` + `src/lib/` | New | Reusable UI, `apiClient`, hooks, domain types. |
| `docs/` + `README.md` | New | Diagrams, install/deploy guides, environment example. |

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| Greenfield dependency conflicts (Next 15, React 19, Tailwind v4, Zod 4) | Med | Pin compatible versions; verify `build` after each install. |
| Neon serverless cold-start/connection limits | Med | Use pooled `DATABASE_URL`; provide `DIRECT_URL` for migrations. |
| MVP scope exceeds 400-line review budget | High | Force-chained PR slices: setup → auth → users → catalog → copies → loans → UI/docs/tests. |
| JWT in `localStorage` XSS exposure | Low-Med | Sanitize rendered text, validate all inputs, migrate to HttpOnly cookie post-MVP. |
| Inactive user/copy edge cases | Med | Enforce rules in service layer with explicit Vitest cases. |

## Rollback Plan

Each chained PR targets a feature branch; revert any slice via GitHub revert or `git revert`. Prisma migrations can be rolled back by applying the previous migration. Vercel production deploys can be rolled back to the prior deployment in the dashboard.

## Dependencies

- Neon PostgreSQL database and connection string.
- Vercel project and deployment target configured.
- Node 20+ and npm available in the environment.

## Success Criteria

- [ ] `npm run build` passes with zero TypeScript errors.
- [ ] All MVP endpoints return consistent API responses and pass handler/service tests.
- [ ] Loan creation and return operations run inside Prisma `$transaction`.
- [ ] UI is responsive on mobile and desktop with role-based navigation and guards.
- [ ] README and `docs/` explain architecture, setup, business rules, and deployment.
