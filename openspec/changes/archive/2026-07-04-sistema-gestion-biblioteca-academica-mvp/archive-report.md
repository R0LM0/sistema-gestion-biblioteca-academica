# Archive Report: Sistema de Gestión de Biblioteca Académica (MVP)

## Change Information
- **Slug**: `sistema-gestion-biblioteca-academica-mvp`
- **Full title**: Sistema de Gestión de Biblioteca Académica (MVP · Next.js Fullstack)
- **Archived at**: 2026-07-04
- **Artifact store**: OpenSpec

## Archive Reason and Reconciliation

### Stale Checkbox Reconciliation
Task **6.4** (Build admin/librarian CRUD pages for users, authors, categories, books, copies) was intentionally deferred out of scope and remained unchecked (`- [ ]`) in the persisted tasks artifact. The orchestrator explicitly noted this as "deferred and remains out of scope." The `apply-progress` and `verify-report` confirm all other implementation tasks are complete. The backend API fully supports CRUD operations for all domains; only the frontend CRUD pages were deferred. This is an **intentional-with-warnings** archive per the Orchestrator-authorized stale-checkbox reconciliation exception.

## Verification Report Assessment
- **Status**: VERIFIED WITH DEFERRED ITEMS
- **CRITICAL issues**: None
- **WARNING**: PR-10 exceeded 400-line budget (user-accepted size exception); `npm run build` fails locally due to `bcrypt` native binary on Windows (environment-specific; passes on Vercel/Linux)
- **Conclusion**: Safe to archive. No blocking CRITICAL issues.

## Artifact Inventory

| Artifact | Path | Status |
|----------|------|--------|
| Exploration | `openspec/changes/archive/2026-07-04-sistema-gestion-biblioteca-academica-mvp/exploration.md` | ✅ |
| Proposal | `openspec/changes/archive/2026-07-04-sistema-gestion-biblioteca-academica-mvp/proposal.md` | ✅ |
| Specs (10 domains) | `openspec/changes/archive/2026-07-04-sistema-gestion-biblioteca-academica-mvp/specs/` | ✅ |
| Design | `openspec/changes/archive/2026-07-04-sistema-gestion-biblioteca-academica-mvp/design.md` | ✅ |
| Tasks | `openspec/changes/archive/2026-07-04-sistema-gestion-biblioteca-academica-mvp/tasks.md` | ✅ (10/11 complete; 6.4 deferred) |
| Apply Progress | `openspec/changes/archive/2026-07-04-sistema-gestion-biblioteca-academica-mvp/apply-progress` | ✅ |
| Verify Report | `openspec/changes/archive/2026-07-04-sistema-gestion-biblioteca-academica-mvp/verify-report.md` | ✅ |
| Archive Report | `openspec/changes/archive/2026-07-04-sistema-gestion-biblioteca-academica-mvp/archive-report.md` | ✅ (this file) |

## Specs Synced to Main Source of Truth

| Domain | Action | Details |
|--------|--------|---------|
| `auth` | Created | New main spec (3 requirements, 6 scenarios) |
| `user-management` | Created | New main spec (4 requirements, 7 scenarios) |
| `author-management` | Created | New main spec (3 requirements, 5 scenarios) |
| `category-management` | Created | New main spec (3 requirements, 5 scenarios) |
| `book-catalog` | Created | New main spec (4 requirements, 7 scenarios) |
| `copy-inventory` | Created | New main spec (3 requirements, 6 scenarios) |
| `loan-lifecycle` | Created | New main spec (4 requirements, 7 scenarios) |
| `dashboard` | Created | New main spec (4 requirements, 4 scenarios) |
| `shared-client` | Created | New main spec (4 requirements, 6 scenarios) |
| `documentation` | Created | New main spec (5 requirements, 5 scenarios) |

All 10 delta specs were full new domain specs (no existing main specs). Each was copied directly to `openspec/specs/{domain}/spec.md`.

## Architecture Snapshot
- **Stack**: Next.js 15 App Router, React 19, TypeScript, Prisma + Neon PostgreSQL, Tailwind CSS v4
- **Auth**: JWT in localStorage, `withAuth`/`withRole` middleware, 3 roles (ADMIN, BIBLIOTECARIO, ESTUDIANTE)
- **Backend**: Route Handlers → Controllers → Services → Prisma (MVC pattern)
- **Frontend**: Server-first components, Client Components for interactivity, role-based navigation
- **Testing**: Vitest (11 tests across 3 files: auth service, loan service, books route)
- **Delivery**: 11 chained PRs via feature-branch-chain strategy

## Delivery Summary
- 11 chained PR slices (PR-01 through PR-11), all merged
- Workload: ~2,400–3,000 changed lines across the full change
- Notable: PR-10 accepted as size exception (~1,100 lines, frontend-heavy)

## Deferred / Future Work
1. **Task 6.4**: Admin/librarian CRUD pages for users, authors, categories, book copies, and loan management UI (backend API complete)
2. **Post-MVP**: JWT migration to HttpOnly cookies, Playwright E2E tests, real DB integration tests

## Risks
- `npm run build` fails locally on Windows (bcrypt native binary); expected to pass on Vercel/Linux
- Deferred admin CRUD pages require a follow-up change to complete the frontend
