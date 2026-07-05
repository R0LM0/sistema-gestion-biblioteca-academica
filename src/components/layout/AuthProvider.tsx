"use client";

/**
 * Provides auth state, login/logout, and localStorage/cookie sync to the app.
 */

import { useState, useEffect, useCallback, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { apiClient } from "@/lib/apiClient";
import { AuthContextProvider } from "@/hooks/useAuth";
import { getToken, setToken, removeToken, decodeToken } from "@/lib/auth";
import type { UserWithoutPassword } from "@/types/auth";

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<UserWithoutPassword | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setIsLoading(false);
      return;
    }
    if (!decodeToken(token)) {
      removeToken();
      setIsLoading(false);
      return;
    }
    try {
      const { data } = await apiClient<{ user: UserWithoutPassword }>("/api/auth/me");
      setUser(data.user);
      setToken(token);
    } catch {
      removeToken();
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = async (email: string, password: string) => {
    const { data } = await apiClient<{ user: UserWithoutPassword; token: string }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
      headers: { "Content-Type": "application/json" },
      skipAuth: true,
    });
    setToken(data.token);
    setUser(data.user);
    router.push(data.user.role === "ESTUDIANTE" ? "/catalogo" : "/dashboard");
  };

  const logout = async () => {
    try {
      await apiClient<unknown>("/api/auth/logout", { method: "POST" });
    } catch {}
    removeToken();
    setUser(null);
    router.push("/login");
  };

  const register = async (input: { name: string; email: string; password: string }) => {
    await apiClient<{ user: UserWithoutPassword }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(input),
      headers: { "Content-Type": "application/json" },
      skipAuth: true,
    });
  };

  const value = {
    user,
    role: user?.role ?? null,
    isLoading,
    isAuthenticated: !!user,
    login,
    logout,
    register,
  };

  return <AuthContextProvider value={value}>{children}</AuthContextProvider>;
}
