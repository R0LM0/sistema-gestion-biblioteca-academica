"use client";

/**
 * Auth context hook used by client components.
 */

import { createContext, useContext } from "react";
import type { UserWithoutPassword, Role } from "@/types/auth";

export type AuthContextValue = {
  user: UserWithoutPassword | null;
  role: Role | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  register: (input: { name: string; email: string; password: string }) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);
export const AuthContextProvider = AuthContext.Provider;

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
