import "server-only";

import type { Prisma } from "@prisma/client";
import { prisma } from "@/server/config/prisma";
import { AppError } from "@/server/utils/AppError";
import type { CreateCategoryInput, UpdateCategoryInput } from "@/server/validators/category.validator";

export type CategoryFilters = { search?: string; page: number; pageSize: number };

/**
 * List categories with optional search and pagination.
 */
export async function listCategories(filters: CategoryFilters) {
  const { search, page, pageSize } = filters;
  const where: Prisma.CategoryWhereInput = {};
  if (search) where.name = { contains: search, mode: "insensitive" };
  const skip = (page - 1) * pageSize;
  const [categories, total] = await Promise.all([
    prisma.category.findMany({ where, skip, take: pageSize, orderBy: { name: "asc" } }),
    prisma.category.count({ where }),
  ]);
  return { categories, total, page, pageSize };
}

/**
 * Fetch a single category by ID.
 */
export async function getCategoryById(id: string) {
  const category = await prisma.category.findUnique({ where: { id } });
  if (!category) throw new AppError(404, "Category not found");
  return category;
}

async function ensureUniqueName(name: string, excludeId?: string) {
  const existing = await prisma.category.findFirst({
    where: { name: { equals: name, mode: "insensitive" } },
  });
  if (existing && existing.id !== excludeId) throw new AppError(409, "Category name already exists");
}

async function ensureNoLinkedBooks(id: string) {
  const count = await prisma.book.count({ where: { categoryId: id } });
  if (count > 0) throw new AppError(409, "Cannot delete category with linked books");
}

/**
 * Create a category, enforcing unique names.
 */
export async function createCategory(input: CreateCategoryInput) {
  await ensureUniqueName(input.name);
  return prisma.category.create({ data: input });
}

/**
 * Update a category, enforcing unique names.
 */
export async function updateCategory(id: string, input: UpdateCategoryInput) {
  await getCategoryById(id);
  if (input.name) await ensureUniqueName(input.name, id);
  return prisma.category.update({ where: { id }, data: input });
}

/**
 * Delete a category, preventing deletion when linked to books.
 */
export async function deleteCategory(id: string) {
  await getCategoryById(id);
  await ensureNoLinkedBooks(id);
  return prisma.category.delete({ where: { id } });
}
