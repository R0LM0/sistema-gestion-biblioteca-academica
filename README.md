# Sistema de Gestión de Biblioteca Académica

A full-stack MVP for managing an academic library: users, catalog, book copies, and loans with role-based access control.

## Description

Admins and librarians manage accounts, authors, categories, books, copies, and loans. Students browse the catalog and view their own loans. The system enforces business rules such as unique ISBNs and copy codes, a 3-active-loan limit for students, and atomic loan/return transactions.

## Stack

- **Framework**: Next.js 15 (App Router) + React 19
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS v4
- **Database**: PostgreSQL via Prisma + Neon
- **Auth**: JWT stored in `localStorage`
- **Tests**: Vitest

## Architecture

- Thin REST Route Handlers in `src/app/api/**/route.ts`
- Controllers for validation and response formatting
- Domain services in `src/server/services/` enforce rules
- Prisma Client + Neon PostgreSQL for persistence
- Server Components by default; Client Components only for interactivity

## Installation

```bash
npm install
cp .env.example .env
```

Fill in `DATABASE_URL` (pooled) and `DIRECT_URL` (direct) with your Neon PostgreSQL strings.

## Environment Variables

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Pooled connection for the application |
| `DIRECT_URL` | Direct connection for Prisma migrations |
| `JWT_SECRET` | Secret used to sign JWTs |
| `JWT_EXPIRES_IN` | Token expiration (e.g., `7d`) |
| `BCRYPT_SALT_ROUNDS` | bcrypt salt rounds |
| `NODE_ENV` | `development` or `production` |

## Commands

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |
| `npm run test` | Run Vitest tests |
| `npm run db:generate` | Generate Prisma client |
| `npm run db:migrate` | Run migrations in development |
| `npm run db:seed` | Seed the database |

## Migrations and Seed

```bash
npm run db:generate
npm run db:migrate
npm run db:seed
```

## Tests

```bash
npm run test
```

Service and route handler tests use mocked Prisma to stay fast and independent of a real database.

## Test Users

| Email | Role | Password |
|---|---|---|
| `admin@biblio.edu` | ADMIN | `Admin123!` |
| `bibliotecario@biblio.edu` | BIBLIOTECARIO | `Biblio123!` |
| `estudiante@biblio.edu` | ESTUDIANTE | `Estudiante123!` |

## Main Endpoints

| Route | Description | Roles |
|---|---|---|
| `POST /api/auth/register` | Student registration | Any |
| `POST /api/auth/login` | Login | Any |
| `GET /api/auth/me` | Current user | Any |
| `GET/POST /api/users` | User CRUD | ADMIN |
| `GET/POST /api/books` | Book catalog | Read: Any / Write: ADMIN, BIBLIOTECARIO |
| `GET/POST /api/book-copies` | Copy inventory | Read: Any / Write: ADMIN, BIBLIOTECARIO |
| `GET/POST /api/loans` | Loan management | ADMIN, BIBLIOTECARIO |
| `GET /api/loans/my-loans` | Own loans | Any |
| `GET /api/dashboard/summary` | KPI summary | ADMIN, BIBLIOTECARIO |

## Deploy

See [docs/deploy.md](docs/deploy.md) for a step-by-step guide to deploy on Vercel with Neon PostgreSQL.

## Documentation

- [Objectives and scope](docs/objectives.md)
- [Business rules](docs/business-rules.md)
- [Architecture](docs/architecture.md)
- [ER diagram](docs/er-diagram.md)
- [Class diagram](docs/class-diagram.md)
- [Use case diagram](docs/use-case-diagram.md)
- [Component diagram](docs/component-diagram.md)
- [Local setup](docs/local-setup.md)
- [Deploy guide](docs/deploy.md)
