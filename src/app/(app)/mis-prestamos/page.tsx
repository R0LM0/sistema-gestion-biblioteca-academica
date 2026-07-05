"use client";

/**
 * Authenticated user view of their own loans.
 */

import { useEffect, useState } from "react";
import { apiClient } from "@/lib/apiClient";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";
import type { Loan } from "@/types/domain";
import type { BadgeColor } from "@/components/ui/Badge";

function loanStatus(loan: Loan): { label: string; color: BadgeColor; isOverdue: boolean } {
  if (loan.status === "ACTIVO" && new Date(loan.dueDate) < new Date()) {
    return { label: "VENCIDO", color: "danger", isOverdue: true };
  }
  const colors: Record<string, BadgeColor> = {
    ACTIVO: "info",
    DEVUELTO: "success",
    DEVUELTO_TARDE: "warning",
  };
  return { label: loan.status, color: colors[loan.status] ?? "neutral", isOverdue: false };
}

function daysRemainingText(loan: Loan): string {
  if (loan.status !== "ACTIVO") return "";

  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const due = new Date(loan.dueDate);
  due.setHours(0, 0, 0, 0);

  const diffMs = due.getTime() - now.getTime();
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return `Vencido hace ${Math.abs(diffDays)} día${Math.abs(diffDays) === 1 ? "" : "s"}`;
  }
  if (diffDays === 0) {
    return "Vence hoy";
  }
  return `${diffDays} día${diffDays === 1 ? "" : "s"} restantes`;
}

export default function MyLoansPage() {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    apiClient<{ loans: Loan[] }>("/api/loans/my-loans")
      .then(({ data }) => setLoans(data.loans))
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold text-surface-900">Mis préstamos</h1>
        <div className="grid gap-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <Card key={index}>
              <div className="space-y-2">
                <Skeleton width="60%" height={20} />
                <Skeleton width="40%" height={16} />
                <Skeleton width="50%" height={16} />
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (loans.length === 0) {
    return (
      <EmptyState title="Sin préstamos" description="No tenés préstamos registrados." />
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-surface-900">Mis préstamos</h1>
      <div className="grid gap-4">
        {loans.map((loan) => {
          const { label, color, isOverdue } = loanStatus(loan);
          const remaining = daysRemainingText(loan);
          const isWarning =
            loan.status === "ACTIVO" && !isOverdue && remaining.includes("restantes") &&
            Number(remaining.split(" ")[0]) <= 3;

          return (
            <Card
              key={loan.id}
              className={cn(
                "transition-colors",
                isOverdue && "border-danger-300 bg-danger-50",
                isWarning && "border-warning-300 bg-warning-50",
              )}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <h2 className={cn("font-semibold", isOverdue ? "text-danger-900" : "text-surface-900")}>
                    {loan.bookCopy.book.title}
                  </h2>
                  <p className="text-sm text-surface-500">Copia: {loan.bookCopy.code}</p>
                  <p className="text-sm text-surface-500">
                    Préstamo: {new Date(loan.loanDate).toLocaleDateString("es-AR")}
                  </p>
                  <p
                    className={cn(
                      "text-sm",
                      isOverdue && "font-medium text-danger-700",
                      isWarning && "font-medium text-warning-700",
                      !isOverdue && !isWarning && "text-surface-500",
                    )}
                  >
                    Vencimiento: {new Date(loan.dueDate).toLocaleDateString("es-AR")}
                    {remaining && ` · ${remaining}`}
                  </p>
                </div>
                <Badge color={color}>{label}</Badge>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
