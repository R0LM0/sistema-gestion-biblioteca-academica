import { z } from "zod";

/**
 * Zod schemas for book copy inventory endpoints.
 */
export const BOOK_COPY_STATUS = ["DISPONIBLE", "PRESTADO", "DAÑADO", "PERDIDO"] as const;
export type BookCopyStatusValue = (typeof BOOK_COPY_STATUS)[number];

export const createBookCopySchema = z.object({
  code: z.string().min(1, "Code is required").max(50).optional(),
  condition: z.string().max(500).optional(),
  bookId: z.string().min(1, "Book is required"),
});

export const updateBookCopySchema = z.object({
  code: z.string().min(1).max(50).optional(),
  condition: z.string().max(500).optional(),
  bookId: z.string().min(1).optional(),
});

export const bookCopyStatusSchema = z.object({
  status: z.enum(BOOK_COPY_STATUS),
});

export type CreateBookCopyInput = z.infer<typeof createBookCopySchema>;
export type UpdateBookCopyInput = z.infer<typeof updateBookCopySchema>;
export type BookCopyStatusInput = z.infer<typeof bookCopyStatusSchema>;
