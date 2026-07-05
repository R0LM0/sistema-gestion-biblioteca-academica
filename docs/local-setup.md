# Local Setup

## Requirements

- Node.js 20+
- npm
- A Neon PostgreSQL database (or local PostgreSQL)

## Steps

1. Clone the repository and install dependencies:

   ```bash
   npm install
   ```

2. Copy the environment file and fill in your database URLs:

   ```bash
   cp .env.example .env
   ```

3. Generate the Prisma client:

   ```bash
   npm run db:generate
   ```

4. Run migrations:

   ```bash
   npm run db:migrate
   ```

5. Seed the database with default users and sample data:

   ```bash
   npm run db:seed
   ```

6. Start the development server:

   ```bash
   npm run dev
   ```

7. Open [http://localhost:3000](http://localhost:3000) and log in with one of the seeded users.

## Test Users

| Email | Role | Password |
|---|---|---|
| `admin@biblio.edu` | ADMIN | `Admin123!` |
| `bibliotecario@biblio.edu` | BIBLIOTECARIO | `Biblio123!` |
| `estudiante@biblio.edu` | ESTUDIANTE | `Estudiante123!` |

## Running Tests

```bash
npm run test
```

## Linting

```bash
npm run lint
```

## Type Check

```bash
npx tsc --noEmit
```
