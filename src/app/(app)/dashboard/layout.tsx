/**
 * Dashboard layout: staff only (ADMIN and BIBLIOTECARIO), same as the sidebar
 * link and the dashboard API. Students who type the URL see a permission notice.
 */

import { ProtectedRoute } from "@/components/layout/ProtectedRoute";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <ProtectedRoute allowedRoles={["ADMIN", "BIBLIOTECARIO"]}>{children}</ProtectedRoute>;
}
