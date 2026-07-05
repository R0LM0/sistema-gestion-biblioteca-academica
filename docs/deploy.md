# Deploy Guide

## Deploy to Vercel with Neon

### 1. Create the Database

1. Go to [Neon](https://neon.tech) and create a new project.
2. Copy the **pooled** connection string for `DATABASE_URL`.
3. Copy the **direct** connection string for `DIRECT_URL`.

### 2. Configure Environment Variables

In the Vercel dashboard, add the following environment variables:

| Variable | Value |
|---|---|
| `DATABASE_URL` | Pooled Neon connection string |
| `DIRECT_URL` | Direct Neon connection string |
| `JWT_SECRET` | A long random string (e.g., 64 chars) |
| `JWT_EXPIRES_IN` | `7d` |
| `BCRYPT_SALT_ROUNDS` | `10` |
| `NODE_ENV` | `production` |

### 3. Deploy

1. Import the repository in Vercel.
2. Use the default Next.js build settings:
   - Build command: `npm run build`
   - Output directory: `.next`
3. Trigger the first deploy.

### 4. Run Migrations

From your local machine with `DIRECT_URL` pointing to Neon:

```bash
npx prisma migrate deploy
```

### 5. Seed the Database

```bash
npx prisma db seed
```

### 6. Verify

- Visit the deployed URL.
- Log in with the seeded admin account.
- Check the health endpoint at `/api/health`.

## Local `.env.production` template

Create a file named `.env.production` in the project root (it is git-ignored) with this content:

```env
# Database (Neon PostgreSQL - Production)
DATABASE_URL="postgresql://neondb_owner:npg_mk13YvpDZhHx@ep-frosty-frog-aiug7i67-pooler.c-4.us-east-1.aws.neon.tech/neondb?sslmode=require"
DIRECT_URL="postgresql://neondb_owner:npg_mk13YvpDZhHx@ep-frosty-frog-aiug7i67.c-4.us-east-1.aws.neon.tech/neondb?sslmode=require"

# Auth
JWT_SECRET="change-me-in-production-use-a-long-random-string"
JWT_EXPIRES_IN="7d"
BCRYPT_SALT_ROUNDS="10"

# App
NODE_ENV="production"
```

**Important:** Change `JWT_SECRET` to a strong random string before going live.

## Rollback

- Revert the Vercel deployment to a previous build.
- For database rollback, apply the previous Prisma migration with `npx prisma migrate deploy`.
