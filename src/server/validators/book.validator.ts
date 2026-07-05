import { z } from "zod";

/**
 * Zod schemas for book catalog endpoints.
 */
export const createBookSchema = z.object({
  isbn: z.string().min(1, "ISBN is required").max(20),
  title: z.string().min(1, "Title is required").max(200),
  description: z.string().max(2000).optional(),
  publishedYear: z.number().int().min(1000).max(2100).optional(),
  authorId: z.string().min(1, "Author is required"),
  categoryId: z.string().min(1, "Category is required"),
  initialCopies: z.number().int().min(0).max(100).optional(),
});

export const updateBookSchema = z.object({
  isbn: z.string().min(1).max(20).optional(),
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(2000).optional(),
  publishedYear: z.number().int().min(1000).max(2100).optional(),
  authorId: z.string().min(1).optional(),
  categoryId: z.string().min(1).optional(),
});

export const bookStatusSchema = z.object({
  isActive: z.boolean(),
});

export type CreateBookInput = z.infer<typeof createBookSchema>;
export type UpdateBookInput = z.infer<typeof updateBookSchema>;
export type BookStatusInput = z.infer<typeof bookStatusSchema>;
