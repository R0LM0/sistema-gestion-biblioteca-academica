# Component Diagram

```mermaid
graph TD
    Browser[Browser]
    Next[Next.js 15 App Router]
    Middleware[Edge Middleware]
    Pages[React Pages / Components]
    API[API Route Handlers]
    Auth[withAuth / withRole]
    Controllers[Controllers]
    Services[Domain Services]
    Prisma[Prisma Client]
    Neon[(Neon PostgreSQL)]

    Browser -->|HTTP + JWT| Next
    Next --> Middleware
    Middleware --> Pages
    Pages --> API
    API --> Auth
    Auth --> Controllers
    Controllers --> Services
    Services --> Prisma
    Prisma --> Neon
```

## Component Responsibilities

- **Edge Middleware**: superficial session check via cookie; redirects unauthenticated requests.
- **API Route Handlers**: parse requests, apply guards, and forward to controllers.
- **Controllers**: validate input and format responses.
- **Domain Services**: enforce business rules and orchestrate Prisma operations.
- **Prisma Client**: type-safe database access and migrations.
