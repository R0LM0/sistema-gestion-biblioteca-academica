import "server-only";

import { AppError } from "@/server/utils/AppError";

type RateLimitEntry = {
  count: number;
  resetAt: number;
};

const store = new Map<string, RateLimitEntry>();
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

/**
 * Basic in-memory rate limiter for a single endpoint (e.g. login).
 * Tracks attempts per key and rejects requests once MAX_ATTEMPTS
 * are made within the rolling WINDOW_MS.
 */
export function checkRateLimit(key: string): void {
  const now = Date.now();
  const entry = store.get(key);

  if (entry && entry.resetAt > now) {
    if (entry.count >= MAX_ATTEMPTS) {
      throw new AppError(429, "Too many attempts. Please try again later.");
    }
    entry.count += 1;
  } else {
    store.set(key, { count: 1, resetAt: now + WINDOW_MS });
  }
}
