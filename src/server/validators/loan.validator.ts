import { z } from "zod";

/**
 * Zod schemas for loan lifecycle endpoints.
 */
export const LOAN_STATUS = ["ACTIVO", "DEVUELTO", "DEVUELTO_TARDE", "VENCIDO"] as const;
export type LoanStatusValue = (typeof LOAN_STATUS)[number];

export const createLoanSchema = z.object({
  userId: z.string().min(1, "User is required"),
  bookCopyId: z.string().min(1, "Book copy is required"),
  dueDate: z.string().datetime().optional(),
});

export const loanStatusSchema = z.object({
  status: z.enum([...LOAN_STATUS]),
});

export type CreateLoanInput = z.infer<typeof createLoanSchema>;
export type LoanStatusInput = z.infer<typeof loanStatusSchema>;
