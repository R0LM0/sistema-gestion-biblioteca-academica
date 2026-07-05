import "server-only";

import type { Prisma } from "@prisma/client";
import { prisma } from "@/server/config/prisma";
import { AppError } from "@/server/utils/AppError";
import type { CreateAuthorInput, UpdateAuthorInput } from "@/server/validators/author.validator";

export type AuthorFilters = { search?: string; page: number; pageSize: number };

/**
 * List authors with optional search and pagination.
 */
export async function listAuthors(filters: AuthorFilters) {
  const { search, page, pageSize } = filters;
  const where: Prisma.AuthorWhereInput = {};
  if (search) where.name = { contains: search, mode: "insensitive" };
  const skip = (page - 1) * pageSize;
  const [authors, total] = await Promise.all([
    prisma.author.findMany({ where, skip, take: pageSize, orderBy: { name: "asc" } }),
    prisma.author.count({ where }),
  ]);
  return { authors, total, page, pageSize };
}

/**
 * Fetch a single author by ID.
 */
export async function getAuthorById(id: string) {
  const author = await prisma.author.findUnique({ where: { id } });
  if (!author) throw new AppError(404, "Author not found");
  return author;
}

async function ensureUniqueName(name: string, excludeId?: string) {
  const existing = await prisma.author.findFirst({
    where: { name: { equals: name, mode: "insensitive" } },
  });
  if (existing && existing.id !== excludeId) throw new AppError(409, "Author name already exists");
}

async function ensureNoLinkedBooks(id: string) {
  const count = await prisma.book.count({ where: { authorId: id } });
  if (count > 0) throw new AppError(409, "Cannot delete author with linked books");
}

/**
 * Create an author, enforcing unique names.
 */
export async function createAuthor(input: CreateAuthorInput) {
  await ensureUniqueName(input.name);
  return prisma.author.create({ data: input });
}

/**
 * Update an author, enforcing unique names.
 */
export async function updateAuthor(id: string, input: UpdateAuthorInput) {
  await getAuthorById(id);
  if (input.name) await ensureUniqueName(input.name, id);
  return prisma.author.update({ where: { id }, data: input });
}

/**
 * Delete an author, preventing deletion when linked to books.
 */
export async function deleteAuthor(id: string) {
  await getAuthorById(id);
  await ensureNoLinkedBooks(id);
  return prisma.author.delete({ where: { id } });
}
