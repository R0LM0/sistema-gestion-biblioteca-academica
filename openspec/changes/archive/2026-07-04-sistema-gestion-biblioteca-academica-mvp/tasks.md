# Tasks: Sistema de Gestión de Biblioteca Académica (MVP)

## Review Workload Forecast

- Estimated changed lines: 2,400 – 3,000
- 400-line budget risk: High
- Chained PRs recommended: Yes
- Chain strategy: feature-branch-chain

Decision needed before apply: No
Chained PRs recommended: Yes
Chain strategy: feature-branch-chain
400-line budget risk: High

## Phase 1: Foundation (PR-01 → `feature/biblioteca-mvp`)

- [x] **1.1** Bootstrap Next.js 15 + React 19 + Tailwind v4 (`package.json`, `tsconfig.json`, `next.config.ts`, `globals.css`, `.env.example`) — install and dev start succeed (~120 lines).
- [x] **1.2** Create Prisma schema (models, enums) and singleton `src/server/config/prisma.ts` — `prisma generate` succeeds (~120 lines).
- [x] **1.3** Add initial migration and `prisma/seed.ts` with default users — migrate and seed create users (~100 lines).

## Phase 2: Auth & Users (PR-02, PR-03)

- [x] **2.1** Create `AppError`, `handleError`, `apiResponse`, hash/JWT utils — hash/JWT unit tests pass (~80 lines).
- [x] **2.2** Implement `withAuth`/`withRole` wrappers and auth Zod 4 validators — guards return 401/403 and attach user (~90 lines).
- [x] **2.3** Build auth service and `src/app/api/auth/**/route.ts` (register, login, me, logout) — auth spec scenarios pass (~140 lines).
- [x] **2.4** Build user service and `src/app/api/users/**/route.ts` CRUD + status — admin CRUD works; self-lockout/self-delete return 400 (~150 lines).

## Phase 3: Catalog (PR-04, PR-05)

- [x] **3.1** Build author service, validators, and `src/app/api/authors/**/route.ts` CRUD — duplicates and linked-book deletes return 409 (~120 lines).
- [x] **3.2** Build category service, validators, and `src/app/api/categories/**/route.ts` CRUD — duplicates and linked-book deletes return 409 (~120 lines).
- [x] **3.3** Build book service and `src/app/api/books/**/route.ts` CRUD, search, status — ISBN unique, search, deactivation guard work (~170 lines).

## Phase 4: Inventory & Loans (PR-06, PR-07)

- [x] **4.1** Build book-copy service and `src/app/api/book-copies/**/route.ts` CRUD + status — unique code; loaned-copy delete returns 409 (~150 lines).
- [x] **4.2** Build loan service with atomic `$transaction` create/return — loan eligibility and return rules pass (~180 lines).
- [x] **4.3** Build `src/app/api/loans/**/route.ts` (list, create, return, my-loans) — loan/return and my-loans work (~110 lines).

## Phase 5: Dashboard & Shared Client (PR-08)

- [x] **5.1** Build dashboard service and `GET /api/dashboard` summary route — returns correct KPIs (~70 lines).
- [x] **5.2** Create `src/lib/apiClient.ts`, `useAuth` hook/context, and reusable UI components — apiClient sends JWT, redirects on 401, components render (~200 lines).

## Phase 6: Frontend Pages (PR-09, PR-10)

- [x] **6.1** Build layout, nav, and `/login` page — login and role-based nav work (~160 lines).
- [x] **6.2** Build `/dashboard` and `/my-loans` pages — dashboard and my-loans render per role (~120 lines).
- [x] **6.3** Build `/catalog` search page and `/books/[id]` detail page — catalog search and detail work (~120 lines).
- [ ] **6.4** Build admin/librarian CRUD pages for users, authors, categories, books, copies — admin CRUD pages work (~250 lines).

## Phase 7: Documentation & Final Verification (PR-11)

- [x] **7.1** Write `README.md`, `.env.example`, `docs/architecture.md`, `docs/er-diagram.md`, `docs/business-rules.md`, `docs/deploy.md` — README supports install, migrate, seed, deploy (~250 lines).
- [x] **7.2** Run `npm run build`, `npm run lint`; fix issues; add missing integration tests — build and lint pass with zero errors (~80 lines).
