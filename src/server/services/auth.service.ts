import "server-only";

import { Role, type User } from "@prisma/client";
import { prisma } from "@/server/config/prisma";
import { AppError } from "@/server/utils/AppError";
import { comparePassword, hashPassword } from "@/server/utils/hash";
import { signToken } from "@/server/utils/jwt";
import type { RegisterInput, LoginInput } from "@/server/validators/auth.validator";
import type { Role as AppRole, UserWithoutPassword } from "@/types/auth";

function sanitizeUser(user: User): UserWithoutPassword {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role as AppRole,
    isActive: user.isActive,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

/**
 * Register a new student account.
 * Public registration always defaults to ESTUDIANTE.
 */
export async function register(input: RegisterInput): Promise<UserWithoutPassword> {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw new AppError(409, "Email already registered");
  }

  const passwordHash = await hashPassword(input.password);

  const user = await prisma.user.create({
    data: {
      email: input.email,
      name: input.name,
      passwordHash,
      role: Role.ESTUDIANTE,
      isActive: true,
    },
  });

  return sanitizeUser(user);
}

/**
 * Authenticate a user and issue a signed JWT.
 * Only active accounts may log in.
 */
export async function login(
  input: LoginInput,
): Promise<{ user: UserWithoutPassword; token: string }> {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!user) {
    throw new AppError(401, "Invalid credentials");
  }

  if (!user.isActive) {
    throw new AppError(403, "Account is inactive");
  }

  const valid = await comparePassword(input.password, user.passwordHash);
  if (!valid) {
    throw new AppError(401, "Invalid credentials");
  }

  const token = signToken({ userId: user.id, email: user.email, role: user.role as AppRole });
  return { user: sanitizeUser(user), token };
}

/**
 * Fetch the current authenticated user by ID.
 */
export async function me(userId: string): Promise<UserWithoutPassword> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new AppError(401, "User not found");
  }

  return sanitizeUser(user);
}
