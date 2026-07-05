"use client";

/**
 * Admin section layout: restricts access to ADMIN users.
 */

import { ProtectedRoute } from "@/components/layout/ProtectedRoute";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <div className="space-y-4">
        <h1 className="text-2xl font-bold text-surface-900">Administración</h1>
        {children}
      </div>
    </ProtectedRoute>
  );
}
