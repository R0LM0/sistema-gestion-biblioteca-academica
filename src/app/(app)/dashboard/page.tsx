"use client";

/**
 * Dashboard with KPI cards for staff.
 */

import { useEffect, useState } from "react";
import { apiClient } from "@/lib/apiClient";
import { useAuth } from "@/hooks/useAuth";
import { Card } from "@/components/ui/Card";
import { Spinner } from "@/components/ui/Spinner";
import { Badge } from "@/components/ui/Badge";

type DashboardSummary = {
  totalBooks: number;
  totalCopies: number;
  availableCopies: number;
  loanedCopies: number;
  activeLoans: number;
  overdueLoans: number;
  totalUsers: number;
};

const KPI_LABELS: { key: keyof DashboardSummary; label: string }[] = [
  { key: "totalBooks", label: "Libros" },
  { key: "totalCopies", label: "Ejemplares" },
  { key: "availableCopies", label: "Disponibles" },
  { key: "loanedCopies", label: "Prestados" },
  { key: "activeLoans", label: "Préstamos activos" },
  { key: "overdueLoans", label: "Vencidos" },
  { key: "totalUsers", label: "Usuarios" },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiClient<DashboardSummary>("/api/dashboard/summary")
      .then(({ data }) => setSummary(data))
      .catch((err) => setError(err instanceof Error ? err.message : "Error al cargar el panel"))
      .finally(() => setIsLoading(false));
  }, []);

  if (user?.role === "ESTUDIANTE") {
    return <p className="p-8 text-center text-slate-600">No tenés permiso para ver esta sección.</p>;
  }

  if (isLoading) return <Spinner className="mx-auto mt-12 block" />;
  if (error) return <p className="p-8 text-center text-red-600">{error}</p>;
  if (!summary) return null;

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-slate-900">Panel de control</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {KPI_LABELS.map(({ key, label }) => (
          <Card key={key} className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-600">{label}</span>
            <Badge color={key === "overdueLoans" && summary[key] > 0 ? "danger" : "info"}>
              {summary[key]}
            </Badge>
          </Card>
        ))}
      </div>
    </div>
  );
}
