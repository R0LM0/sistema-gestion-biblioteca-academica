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
 * Generate a unique copy code for a book.
 * Format: LIB-{first 6 chars of bookId uppercase}-{3-digit sequence}.
 * Sequence is based on existing copies of the book, computed inside a transaction.
 */
export async function generateCopyCode(tx: Prisma.TransactionClient, bookId: string): Promise<string> {
  const prefix = `LIB-${bookId.slice(0, 6).toUpperCase()}`;
  const count = await tx.bookCopy.count({ where: { bookId } });
  const sequence = String(count + 1).padStart(3, "0");
  return `${prefix}-${sequence}`;
}

/**
 * Create a book copy, generating a code when omitted.
 * Uses a transaction and retries on unique constraint collisions.
 */
export async function createBookCopy(input: CreateBookCopyInput) {
  await ensureBookExists(input.bookId);

  if (input.code) {
    await ensureUniqueCode(input.code);
    return prisma.bookCopy.create({
      data: { bookId: input.bookId, code: input.code, condition: input.condition },
      include: detailInclude,
    });
  }

  const maxAttempts = 5;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      return await prisma.$transaction(async (tx) => {
        const code = await generateCopyCode(tx, input.bookId);
        const existing = await tx.bookCopy.findUnique({ where: { code } });
        if (existing) {
          throw new AppError(409, "Generated copy code collision");
        }
        return tx.bookCopy.create({
          data: { bookId: input.bookId, code, condition: input.condition },
          include: detailInclude,
        });
      });
    } catch (error) {
      if (error instanceof AppError && error.message === "Generated copy code collision" && attempt < maxAttempts - 1) {
        continue;
      }
      throw error;
    }
  }

  throw new AppError(500, "Unable to generate a unique copy code");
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
