import "server-only";

import { PrismaClient } from "@prisma/client";

/**
 * Singleton Prisma Client.
 * Reuses the same instance across hot reloads in development
 * and prevents connection exhaustion in production.
 */
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
