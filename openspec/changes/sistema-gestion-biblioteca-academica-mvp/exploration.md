## Exploration: Sistema de Gestión de Biblioteca Académica (MVP)

### Current State

The `biblioteca` workspace is a greenfield project. There is no `package.json`, no source directory, no framework entry points, and no existing application code. The only artifacts present are the OpenSpec SDD scaffold created during init:

- `openspec/config.yaml` — persistence mode, project context, and phase rules.
- `openspec/init-report.md` — confirms no stack, runner, linter, or type checker was detected.
- `openspec/specs/` — empty; will hold the long-term source-of-truth spec.
- `openspec/changes/` — empty active-change folder before this exploration.

Because nothing exists yet, the implementation has no legacy constraints, no migration path, and no pre-existing patterns to follow. The first implementation phase must establish the project structure, tooling, and conventions from scratch.

### Affected Areas

All areas below are **new** and must be created:

- `package.json` + lockfile — define Next.js 15, React 19, Prisma, Tailwind CSS v4, bcrypt, jsonwebtoken, Zod 4, Vitest, and dev tooling.
- `prisma/schema.prisma` — data model for `User`, `Author`, `Category`, `Book`, `BookCopy`, `Loan`, plus enums `Role`, `BookCopyStatus`, `LoanStatus`.
- `prisma/seed.ts` — idempotent seed with default admin/bibliotecario/estudiante users.
- `src/server/config/prisma.ts` — singleton Prisma Client.
- `src/server/services/` — domain services (auth, users, authors, categories, books, copies, loans, dashboard).
- `src/server/controllers/` — thin controllers for Route Handlers.
- `src/server/validators/` — Zod 4 schemas for input validation.
- `src/server/middleware/` / `src/server/utils/` — `withAuth`, `withRole`, `AppError`, `handleError`.
- `src/app/api/**/route.ts` — REST endpoints for auth, users, authors, categories, books, copies, loans, dashboard, health.
- `src/middleware.ts` — Edge middleware for superficial route redirection only.
- `src/app/` — pages and layouts: login, dashboard, catalog, admin CRUDs, librarian loans, student **my loans**.
- `src/components/` + `src/features/` + `src/hooks/` + `src/lib/` + `src/types/` — shared UI, feature modules, data-fetching hooks, API client, and domain types.
- `src/lib/apiClient.ts` — same-origin fetch wrapper that reads JWT from `localStorage`.
- `vitest.config.ts` + `src/server/**/*.test.ts` — unit/integration tests for services and handlers.
- `docs/` — objectives, scope, business rules, Mermaid diagrams (ER, use cases, architecture, components), local/deploy guides.
- `README.md` + `.env.example` — setup, env vars, scripts, test users, endpoints.

### Approaches

1. **Full-stack Next.js App Router with explicit REST Route Handlers (MVC)** — build the backend as `src/app/api/**/route.ts` controllers that delegate to `src/server/services/` and Prisma, exactly as described in the PRD.
   - Pros: Matches the PRD's chosen architecture; clear separation of concerns for academic defense; easy to document and test each layer independently; aligns with the provided endpoint list and role-based guards.
   - Cons: More boilerplate than Server Actions; requires manual `apiClient` and JWT handling on the client.
   - Effort: Medium-High (mostly because of the greenfield setup and the number of endpoints).

2. **Next.js App Router with Server Actions replacing the REST layer** — move mutations and queries into `src/server/actions/` and consume them directly from Server/Client Components.
   - Pros: Less boilerplate; leverages React 19 `useActionState`; aligns with Vercel/Next.js idioms.
   - Cons: Deviates from the PRD; harder to document a clean MVC boundary; role guards and tests must be restructured; the published endpoint list becomes irrelevant.
   - Effort: Medium.

### Recommendation

Adopt **Approach 1**. The PRD already selected explicit Route Handlers, MVC layering, and a published endpoint list. Departing from that would force a redesign of documentation, tests, and the academic defense narrative. Server Actions can be reserved for small, internal UX helpers later if needed, but the core system should follow the PRD.

### Risks

- **Greenfield setup risk**: Node/npm versions, Tailwind CSS v4 CSS-based configuration, Zod 4 breaking syntax changes, and React 19 compiler assumptions must be verified as soon as dependencies are installed.
- **Scope risk**: The MVP covers authentication, roles, six entity CRUDs, atomic loan transactions, dashboard, documentation, and tests. It will far exceed the 400-line review budget and must be sliced into chained PRs per the `force-chained` delivery strategy.
- **Database/runtime risk**: Neon PostgreSQL + Prisma on Vercel serverless can hit cold-start/connection limits. Consider Prisma Accelerate or a pooled connection string via `DIRECT_URL`.
- **Security risk**: Storing JWT in `localStorage` is acceptable for the MVP but vulnerable to XSS. The implementation must still sanitize rendered text and validate all server inputs with Zod.
- **Testing risk**: Strict TDD is disabled because no test runner exists yet. Vitest must be configured before meaningful test coverage can be enforced.

### Ready for Proposal

Yes. The request is concrete, the domain model is provided, and the technology choices are fixed. The next step is `sdd-propose` to lock scope, rollback plan, and the chained-PR slicing strategy.
