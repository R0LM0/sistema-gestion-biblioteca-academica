# Architecture

## Overview

The application follows a layered Next.js 15 App Router architecture. Route Handlers stay thin and delegate domain logic to services. Services enforce business rules and interact with Prisma + Neon PostgreSQL.

## Data Flow

```text
Browser ──apiClient + JWT──▶ Route Handler ──▶ Controller ──▶ Service ──▶ Prisma ──▶ Neon
                                │                                              │
                                └────────── withAuth / withRole ───────────────┘
```

- The JWT is stored in `localStorage` under `biblioteca-token`.
- `withAuth` verifies the Bearer token and attaches `userId`, `email`, and `role`.
- `withRole` rejects requests when the role is not allowed.

## Roles and Permissions

| Area | ADMIN | BIBLIOTECARIO | ESTUDIANTE |
|---|---|---|---|
| Users CRUD | Yes | No | No |
| Authors / Categories CRUD | Yes | Yes | Read only |
| Books / Copies CRUD | Yes | Yes | Read only |
| Loans create / return | Yes | Yes | No |
| My loans | Yes | Yes | Yes |
| Dashboard | Yes | Yes | No |
| Catalog | Yes | Yes | Yes |

## Main Endpoints

| Method | Route | Auth | Roles |
|---|---|---|---|
| POST | `/api/auth/{register,login,logout}` | Mixed | Any |
| GET | `/api/auth/me` | Yes | Any |
| GET/POST | `/api/users` | Yes | ADMIN |
| GET/PUT/DELETE | `/api/users/[id]` | Yes | ADMIN |
| GET/POST | `/api/authors`, `/api/categories`, `/api/books`, `/api/book-copies` | Yes | Any read / ADMIN+BIBLIOTECARIO write |
| GET/POST | `/api/loans` | Yes | ADMIN+BIBLIOTECARIO |
| POST | `/api/loans/[id]/return` | Yes | ADMIN+BIBLIOTECARIO |
| GET | `/api/loans/my-loans` | Yes | Any |
| GET | `/api/dashboard/summary` | Yes | ADMIN+BIBLIOTECARIO |

## Key Decisions

- Server Components are the default; Client Components are used only for interactivity.
- Domain errors use `AppError` and are mapped to consistent HTTP responses by `handleError`.
- Loan create/return run inside `prisma.$transaction` to keep copy and loan state consistent.
