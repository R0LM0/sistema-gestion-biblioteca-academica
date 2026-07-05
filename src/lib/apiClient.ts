"use client";

/**
 * Same-origin fetch wrapper that injects the JWT and redirects on 401.
 */

import { getToken, removeToken } from "@/lib/auth";

type ApiClientOptions = RequestInit & {
  skipAuth?: boolean;
};

type ApiSuccess<T> = { success: true; message: string; data: T };

/**
 * Call the same-origin API with the stored Bearer token.
 * Redirects to /login on 401 and throws on other error responses.
 */
export async function apiClient<T>(
  path: string,
  options: ApiClientOptions = {},
): Promise<ApiSuccess<T>> {
  const { skipAuth, ...init } = options;
  const headers = new Headers(init.headers);

  if (!skipAuth) {
    const token = getToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  const response = await fetch(path, {
    ...init,
    headers,
  });

  if (response.status === 401) {
    removeToken();
    if (typeof window !== "undefined") {
      window.location.assign("/login");
    }
    throw new Error("Sesión expirada");
  }

  if (!response.ok) {
    const body = await response.json().catch(() => ({}) as { message?: string; errors?: string[] });
    const detail = body.errors?.length ? `${body.errors.join(" ")}` : body.message;
    throw new Error(detail ?? `Error ${response.status}`);
  }

  return response.json() as Promise<ApiSuccess<T>>;
}
