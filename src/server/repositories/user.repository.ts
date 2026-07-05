import "server-only";

import type { Prisma, Role } from "@prisma/client";
import { prisma } from "@/server/config/prisma";

/**
 * Repository for User persistence queries.
 * Keeps Prisma calls isolated and excludes passwordHash by default.
 */

const userSelect = {
  id: true,
  email: true,
  name: true,
  role: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;

export type UserWithoutPassword = Prisma.UserGetPayload<{ select: typeof userSelect }>;

export type UserFilters = {
  search?: string;
  role?: Role;
  page?: number;
  pageSize?: number;
};

export async function findMany(filters: UserFilters): Promise<{ users: UserWithoutPassword[]; total: number; page: number; pageSize: number }> {
  const { search, role, page = 1, pageSize = 10 } = filters;

  const where: Prisma.UserWhereInput = {};
  if (search) {
    where.OR = [
      { email: { contains: search, mode: "insensitive" } },
      { name: { contains: search, mode: "insensitive" } },
    ];
  }
  if (role) where.role = role;

  const skip = (page - 1) * pageSize;
  const take = pageSize;

  const [users, total] = await Promise.all([
    prisma.user.findMany({ where, select: userSelect, skip, take, orderBy: { createdAt: "desc" } }),
    prisma.user.count({ where }),
  ]);

  return { users, total, page, pageSize };
}

export async function findById(id: string): Promise<UserWithoutPassword | null> {
  return prisma.user.findUnique({ where: { id }, select: userSelect });
}

export async function findByEmail(email: string): Promise<UserWithoutPassword | null> {
  return prisma.user.findUnique({ where: { email }, select: userSelect });
}

export async function create(data: Prisma.UserCreateInput): Promise<UserWithoutPassword> {
  return prisma.user.create({ data, select: userSelect });
}

export async function update(id: string, data: Prisma.UserUpdateInput): Promise<UserWithoutPassword> {
  return prisma.user.update({ where: { id }, data, select: userSelect });
}

export async function remove(id: string): Promise<UserWithoutPassword> {
  return prisma.user.delete({ where: { id }, select: userSelect });
}
