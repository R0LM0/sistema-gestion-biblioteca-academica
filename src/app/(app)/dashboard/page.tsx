"use client";

/**
 * Dashboard with KPI cards and recent/overdue loans for staff.
 */

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiClient } from "@/lib/apiClient";
import { useAuth } from "@/hooks/useAuth";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  BookOpen,
  Copy,
  CheckCircle,
  RotateCcw,
  Users,
  AlertCircle,
  Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Loan } from "@/types/domain";

type DashboardSummary = {
  totalBooks: number;
  totalCopies: number;
  availableCopies: number;
  loanedCopies: number;
  activeLoans: number;
  overdueLoans: number;
  totalUsers: number;
};

type KpiItem = {
  key: keyof DashboardSummary;
  label: string;
  icon: React.ReactNode;
  color: string;
};

const KPI_ITEMS: KpiItem[] = [
  {
    key: "totalBooks",
    label: "Libros",
    icon: <BookOpen className="h-5 w-5 text-primary-600" />,
    color: "bg-primary-50",
  },
  {
    key: "totalCopies",
    label: "Ejemplares",
    icon: <Copy className="h-5 w-5 text-info-600" />,
    color: "bg-info-50",
  },
  {
    key: "availableCopies",
    label: "Disponibles",
    icon: <CheckCircle className="h-5 w-5 text-success-600" />,
    color: "bg-success-50",
  },
  {
    key: "loanedCopies",
    label: "Prestados",
    icon: <RotateCcw className="h-5 w-5 text-warning-600" />,
    color: "bg-warning-50",
  },
  {
    key: "activeLoans",
    label: "Préstamos activos",
    icon: <Clock className="h-5 w-5 text-info-600" />,
    color: "bg-info-50",
  },
  {
    key: "overdueLoans",
    label: "Vencidos",
    icon: <AlertCircle className="h-5 w-5 text-danger-600" />,
    color: "bg-danger-50",
  },
  {
    key: "totalUsers",
    label: "Usuarios",
    icon: <Users className="h-5 w-5 text-primary-600" />,
    color: "bg-primary-50",
  },
];

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("es-AR");
}

function LoanListItem({ loan }: { loan: Loan }) {
  return (
    <div className="flex items-center justify-between py-3">
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-surface-900">{loan.bookCopy.book.title}</p>
        <p className="text-xs text-surface-500">
          {loan.user.name} · Vence {formatDate(loan.dueDate)}
        </p>
      </div>
      <Badge color={loan.status === "VENCIDO" ? "danger" : "info"}>{loan.status}</Badge>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [overdueLoans, setOverdueLoans] = useState<Loan[]>([]);
  const [recentLoans, setRecentLoans] = useState<Loan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      apiClient<{ summary: DashboardSummary }>("/api/dashboard/summary"),
      apiClient<{ loans: Loan[]; total: number }>("/api/loans?status=VENCIDO&pageSize=5"),
      apiClient<{ loans: Loan[]; total: number }>("/api/loans?pageSize=5"),
    ])
      .then(([summaryRes, overdueRes, recentRes]) => {
        setSummary(summaryRes.data.summary);
        setOverdueLoans(overdueRes.data.loans);
        setRecentLoans(recentRes.data.loans);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Error al cargar el panel"))
      .finally(() => setIsLoading(false));
  }, []);

  if (user?.role === "ESTUDIANTE") {
    return <p className="p-8 text-center text-surface-600">No tenés permiso para ver esta sección.</p>;
  }

  if (isLoading) return <Spinner className="mx-auto mt-12 block" />;
  if (error) return <p className="p-8 text-center text-danger-600">{error}</p>;
  if (!summary) return null;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-surface-900">Panel de control</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {KPI_ITEMS.map(({ key, label, icon, color }) => (
          <Card
            key={key}
            className="flex items-center justify-between transition-shadow duration-150 hover:shadow-md"
          >
            <div className="flex items-center gap-3">
              <div className={cn("rounded-lg p-2", color)}>{icon}</div>
              <span className="text-sm font-medium text-surface-600">{label}</span>
            </div>
            <Badge color={key === "overdueLoans" && summary[key] > 0 ? "danger" : "info"}>
              {summary[key]}
            </Badge>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-danger-600" />
              <h2 className="font-semibold text-surface-900">Préstamos vencidos</h2>
            </div>
            <Link href="/prestamos?status=VENCIDO">
              <Button size="sm" variant="secondary">Ver todos</Button>
            </Link>
          </div>
          {overdueLoans.length === 0 ? (
            <EmptyState
              title="Sin préstamos vencidos"
              description="No hay préstamos vencidos por el momento."
              className="border-none p-4"
            />
          ) : (
            <ul className="divide-y divide-surface-100">
              {overdueLoans.map((loan) => (
                <li key={loan.id}>
                  <Link
                    href={`/prestamos?status=VENCIDO`}
                    className="block rounded-md transition-colors hover:bg-surface-50 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <LoanListItem loan={loan} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-info-600" />
              <h2 className="font-semibold text-surface-900">Últimos préstamos</h2>
            </div>
            <Link href="/prestamos">
              <Button size="sm" variant="secondary">Ver todos</Button>
            </Link>
          </div>
          {recentLoans.length === 0 ? (
            <EmptyState
              title="Sin préstamos recientes"
              description="No se registraron préstamos recientemente."
              className="border-none p-4"
            />
          ) : (
            <ul className="divide-y divide-surface-100">
              {recentLoans.map((loan) => (
                <li key={loan.id}>
                  <Link
                    href="/prestamos"
                    className="block rounded-md transition-colors hover:bg-surface-50 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <LoanListItem loan={loan} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
