import { z } from "zod";

/**
 * Validates required environment variables at startup.
 * Failing early prevents runtime crashes from missing configuration.
 */
const envSchema = z.object({
  NODE_ENV: z.string().default("development"),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  DIRECT_URL: z.string().min(1, "DIRECT_URL is required"),
  JWT_SECRET: z.string().min(1, "JWT_SECRET is required"),
  JWT_EXPIRES_IN: z.string().min(1, "JWT_EXPIRES_IN is required"),
  BCRYPT_SALT_ROUNDS: z.coerce.number().int().positive(),
});

export const env = envSchema.parse(process.env);
