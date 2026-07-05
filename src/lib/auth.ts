"use client";

/**
 * Client-side helpers for storing and reading the JWT from localStorage.
 */
import { ROLE, type AuthenticatedContext, type Role } from "@/types/auth";

const TOKEN_KEY = "biblioteca-token";
const AUTH_COOKIE = "biblioteca-auth";

function setAuthCookie(value: string, maxAge: number): void {
  if (typeof document === "undefined") return;
  document.cookie = `${AUTH_COOKIE}=${value};path=/;max-age=${maxAge};SameSite=Lax`;
}

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(TOKEN_KEY, token);
  setAuthCookie("1", 60 * 60 * 24 * 7);
}

export function removeToken(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_KEY);
  setAuthCookie("", 0);
}

export function decodeToken(token: string): AuthenticatedContext | null {
  try {
    const base64 = token.split(".")[1];
    if (!base64) return null;

    const json = atob(base64.replace(/-/g, "+").replace(/_/g, "/"));
    const payload = JSON.parse(json) as Record<string, unknown>;

    if (
      typeof payload.userId !== "string" ||
      typeof payload.email !== "string" ||
      typeof payload.role !== "string"
    ) {
      return null;
    }

    const role = ROLE.find((value) => value === payload.role) as Role | undefined;
    if (!role) return null;

    return { userId: payload.userId, email: payload.email, role };
  } catch {
    return null;
  }
}
