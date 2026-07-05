import "server-only";

import { Role } from "@prisma/client";
import * as userRepository from "@/server/repositories/user.repository";
import { AppError } from "@/server/utils/AppError";
import { hashPassword } from "@/server/utils/hash";
import type { CreateUserInput, UpdateUserInput } from "@/server/validators/user.validator";
import type { Role as AppRole, UserWithoutPassword } from "@/types/auth";

function toAppUser(user: userRepository.UserWithoutPassword): UserWithoutPassword {
  return { ...user, role: user.role as AppRole };
}

async function ensureUserExists(id: string): Promise<userRepository.UserWithoutPassword> {
  const user = await userRepository.findById(id);
  if (!user) {
    throw new AppError(404, "User not found");
  }
  return user;
}

/**
 * List users with optional search, role filter, and pagination.
 */
export async function listUsers(filters: userRepository.UserFilters): Promise<{ users: UserWithoutPassword[]; total: number; page: number; pageSize: number }> {
  const result = await userRepository.findMany(filters);
  return { ...result, users: result.users.map(toAppUser) };
}

/**
 * Fetch a single user by ID.
 */
export async function getUserById(id: string): Promise<UserWithoutPassword> {
  const user = await ensureUserExists(id);
  return toAppUser(user);
}

/**
 * Create a user with a chosen role. Enforces unique email.
 */
export async function createUser(input: CreateUserInput): Promise<UserWithoutPassword> {
  const existing = await userRepository.findByEmail(input.email);
  if (existing) {
    throw new AppError(409, "Email already registered");
  }

  const passwordHash = await hashPassword(input.password);
  const user = await userRepository.create({
    email: input.email,
    name: input.name,
    passwordHash,
    role: input.role as Role,
    isActive: input.isActive ?? true,
  });

  return toAppUser(user);
}

/**
 * Update a user. Prevents removing the ADMIN role from yourself.
 */
export async function updateUser(
  id: string,
  input: UpdateUserInput,
  currentUserId: string,
): Promise<UserWithoutPassword> {
  await ensureUserExists(id);

  if (id === currentUserId && input.role && input.role !== "ADMIN") {
    throw new AppError(400, "Cannot remove your own ADMIN role");
  }

  if (input.email) {
    const existing = await userRepository.findByEmail(input.email);
    if (existing && existing.id !== id) {
      throw new AppError(409, "Email already registered");
    }
  }

  const user = await userRepository.update(id, input);
  return toAppUser(user);
}

/**
 * Delete a user. Prevents self-deletion.
 */
export async function deleteUser(id: string, currentUserId: string): Promise<UserWithoutPassword> {
  if (id === currentUserId) {
    throw new AppError(400, "Cannot delete your own account");
  }

  await ensureUserExists(id);
  const user = await userRepository.remove(id);
  return toAppUser(user);
}

/**
 * Activate or deactivate a user. Prevents self-deactivation.
 */
export async function toggleStatus(
  id: string,
  isActive: boolean,
  currentUserId: string,
): Promise<UserWithoutPassword> {
  if (id === currentUserId && !isActive) {
    throw new AppError(400, "Cannot deactivate your own account");
  }

  await ensureUserExists(id);
  const user = await userRepository.update(id, { isActive });
  return toAppUser(user);
}
