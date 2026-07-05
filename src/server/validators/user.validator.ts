import { z } from "zod";
import { ROLE } from "@/types/auth";

/**
 * Zod schemas for user management endpoints.
 */
export const createUserSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  name: z.string().min(1, "Name is required"),
  role: z.enum([...ROLE]),
  isActive: z.boolean().default(true),
});

export const updateUserSchema = z.object({
  email: z.string().email("Invalid email address").optional(),
  name: z.string().min(1, "Name is required").optional(),
  role: z.enum([...ROLE]).optional(),
  isActive: z.boolean().optional(),
});

export const statusSchema = z.object({
  isActive: z.boolean(),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type StatusInput = z.infer<typeof statusSchema>;
