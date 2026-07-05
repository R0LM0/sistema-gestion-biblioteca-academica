import "server-only";
import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "@/server/config/env";
import { AppError } from "@/server/utils/AppError";
import { ROLE, type Role } from "@/types/auth";

export type JwtTokenPayload = {
  userId: string;
  email: string;
  role: Role;
};

/**
 * Sign a JWT with the configured secret and expiration.
 */
export function signToken(payload: JwtTokenPayload): string {
  const options: SignOptions = { expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"] };
  return jwt.sign(payload, env.JWT_SECRET, options);
}

/**
 * Verify a JWT and return a typed payload.
 * Throws AppError(401) for invalid or expired tokens.
 */
export function verifyToken(token: string): JwtTokenPayload {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);

    if (typeof decoded === "string" || decoded === null) {
      throw new AppError(401, "Invalid token payload");
    }

    if (
      typeof decoded.userId !== "string" ||
      typeof decoded.email !== "string" ||
      typeof decoded.role !== "string"
    ) {
      throw new AppError(401, "Invalid token payload");
    }

    const role = ROLE.find((value) => value === decoded.role);
    if (!role) {
      throw new AppError(401, "Invalid token role");
    }

    return { userId: decoded.userId, email: decoded.email, role };
  } catch {
    throw new AppError(401, "Invalid or expired token");
  }
}
