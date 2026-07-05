import "server-only";
import bcrypt from "bcryptjs";
import { env } from "@/server/config/env";

/**
 * bcrypt wrappers for password hashing and comparison.
 */
export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, env.BCRYPT_SALT_ROUNDS);
}

export async function comparePassword(plain: string, hashed: string): Promise<boolean> {
  return bcrypt.compare(plain, hashed);
}
