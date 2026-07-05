import "server-only";

import type { Prisma, BookCopyStatus } from "@prisma/client";
import { prisma } from "@/server/config/prisma";
import { AppError } from "@/server/utils/AppError";
import type {
  CreateBookCopyInput,
  UpdateBookCopyInput,
  BookCopyStatusInput,
} from "@/server/validators/bookCopy.validator";

export type BookCopyFilters = {
  bookId?: string;
  status?: string;
  page: number;
  pageSize: number;
};

const detailInclude = { book: true };

/**
 * List book copies with optional book and status filters and pagination.
 */
export async function listBookCopies(filters: BookCopyFilters) {
  const { bookId, status, page, pageSize } = filters;
  const where: Prisma.BookCopyWhereInput = {};

  if (bookId) where.bookId = bookId;
  if (status) where.status = status as BookCopyStatus;

  const skip = (page - 1) * pageSize;
  const [copies, total] = await Promise.all([
    prisma.bookCopy.findMany({
      where,
      skip,
      take: pageSize,
      orderBy: { code: "asc" },
      include: detailInclude,
    }),
    prisma.bookCopy.count({ where }),
  ]);

  return { copies, total, page, pageSize };
}

/**
 * Fetch a single book copy by ID, including its book.
 */
export async function getBookCopyById(id: string) {
  const copy = await prisma.bookCopy.findUnique({ where: { id }, include: detailInclude });
  if (!copy) throw new AppError(404, "Book copy not found");
  return copy;
}

async function ensureUniqueCode(code: string, excludeId?: string) {
  const existing = await prisma.bookCopy.findUnique({ where: { code } });
  if (existing && existing.id !== excludeId) throw new AppError(409, "Copy code already exists");
}

async function ensureBookExists(bookId: string) {
  const book = await prisma.book.findUnique({ where: { id: bookId } });
  if (!book) throw new AppError(404, "Book not found");
}

/**
 * Create a book copy, enforcing unique code and valid book.
 */
export async function createBookCopy(input: CreateBookCopyInput) {
  await ensureUniqueCode(input.code);
  await ensureBookExists(input.bookId);
  return prisma.bookCopy.create({ data: input, include: detailInclude });
}

/**
 * Update a book copy, enforcing unique code and valid book when changed.
 */
export async function updateBookCopy(id: string, input: UpdateBookCopyInput) {
  await getBookCopyById(id);
  if (input.code) await ensureUniqueCode(input.code, id);
  if (input.bookId) await ensureBookExists(input.bookId);
  return prisma.bookCopy.update({ where: { id }, data: input, include: detailInclude });
}

/**
 * Update the status of a book copy.
 */
export async function updateBookCopyStatus(id: string, input: BookCopyStatusInput) {
  await getBookCopyById(id);
  return prisma.bookCopy.update({ where: { id }, data: { status: input.status }, include: detailInclude });
}

/**
 * Delete a book copy, preventing deletion of loaned copies.
 */
export async function deleteBookCopy(id: string) {
  const copy = await getBookCopyById(id);
  if (copy.status === "PRESTADO") throw new AppError(409, "Cannot delete a loaned copy");
  return prisma.bookCopy.delete({ where: { id } });
}
