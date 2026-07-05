import "server-only";

import type { Prisma } from "@prisma/client";
import { prisma } from "@/server/config/prisma";
import { AppError } from "@/server/utils/AppError";
import { generateCopyCode } from "@/server/services/bookCopy.service";
import type { CreateBookInput, UpdateBookInput } from "@/server/validators/book.validator";

export type BookFilters = {
  search?: string;
  categoryId?: string;
  authorId?: string;
  status?: boolean;
  page: number;
  pageSize: number;
};

const listInclude = { author: true, category: true, copies: true };
const detailInclude = { author: true, category: true, copies: true };

/**
 * List books with optional search, filters, and pagination.
 */
export async function listBooks(filters: BookFilters) {
  const { search, categoryId, authorId, status, page, pageSize } = filters;
  const where: Prisma.BookWhereInput = {};

  if (typeof status === "boolean") where.isActive = status;
  if (authorId) where.authorId = authorId;
  if (categoryId) where.categoryId = categoryId;
  if (search) {
    where.OR = [
      { title: { contains: search, mode: "insensitive" } },
      { author: { name: { contains: search, mode: "insensitive" } } },
      { category: { name: { contains: search, mode: "insensitive" } } },
    ];
  }

  const skip = (page - 1) * pageSize;
  const [books, total] = await Promise.all([
    prisma.book.findMany({ where, skip, take: pageSize, orderBy: { title: "asc" }, include: listInclude }),
    prisma.book.count({ where }),
  ]);

  return { books, total, page, pageSize };
}

/**
 * Fetch a single book by ID, including its copies.
 */
export async function getBookById(id: string) {
  const book = await prisma.book.findUnique({ where: { id }, include: detailInclude });
  if (!book) throw new AppError(404, "Book not found");
  return book;
}

async function ensureUniqueIsbn(isbn: string, excludeId?: string) {
  const existing = await prisma.book.findUnique({ where: { isbn } });
  if (existing && existing.id !== excludeId) throw new AppError(409, "ISBN already exists");
}

async function ensureNoActiveLoans(bookId: string) {
  const count = await prisma.loan.count({
    where: { status: "ACTIVO", bookCopy: { bookId } },
  });
  if (count > 0) throw new AppError(409, "Cannot deactivate book with active loans");
}

async function ensureAuthorExists(authorId: string) {
  const author = await prisma.author.findUnique({ where: { id: authorId } });
  if (!author) throw new AppError(404, "Author not found");
}

async function ensureCategoryExists(categoryId: string) {
  const category = await prisma.category.findUnique({ where: { id: categoryId } });
  if (!category) throw new AppError(404, "Category not found");
}

/**
 * Create a book, enforcing unique ISBN and valid author/category.
 * Optionally creates the requested number of copies with auto-generated codes.
 */
export async function createBook(input: CreateBookInput) {
  await ensureUniqueIsbn(input.isbn);
  await Promise.all([ensureAuthorExists(input.authorId), ensureCategoryExists(input.categoryId)]);

  const { initialCopies = 0, ...bookData } = input;

  return prisma.$transaction(async (tx) => {
    const book = await tx.book.create({ data: bookData, include: listInclude });

    const createdCopies: { id: string; code: string }[] = [];
    for (let i = 0; i < initialCopies; i++) {
      const code = await generateCopyCode(tx, book.id);
      const copy = await tx.bookCopy.create({
        data: { bookId: book.id, code },
      });
      createdCopies.push({ id: copy.id, code });
    }

    return { book, copies: createdCopies };
  });
}

/**
 * Update a book, enforcing unique ISBN and valid author/category when changed.
 */
export async function updateBook(id: string, input: UpdateBookInput) {
  await getBookById(id);

  if (input.isbn) await ensureUniqueIsbn(input.isbn, id);
  if (input.authorId) await ensureAuthorExists(input.authorId);
  if (input.categoryId) await ensureCategoryExists(input.categoryId);

  return prisma.book.update({ where: { id }, data: input, include: listInclude });
}

/**
 * Activate or deactivate a book. Deactivation is blocked when active loans exist.
 */
export async function toggleStatus(id: string, isActive: boolean) {
  await getBookById(id);
  if (!isActive) await ensureNoActiveLoans(id);
  return prisma.book.update({ where: { id }, data: { isActive }, include: listInclude });
}
