"use client";

/**
 * Authenticated user view of their own loans.
 */

import { useEffect, useState } from "react";
import { apiClient } from "@/lib/apiClient";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Spinner } from "@/components/ui/Spinner";
import { EmptyState } from "@/components/ui/EmptyState";
import type { Loan } from "@/types/domain";
import type { BadgeColor } from "@/components/ui/Badge";

function loanStatus(loan: Loan): { label: string; color: BadgeColor } {
  if (loan.status === "ACTIVO" && new Date(loan.dueDate) < new Date()) {
    return { label: "VENCIDO", color: "danger" };
  }
  const colors: Record<string, BadgeColor> = {
    ACTIVO: "info",
    DEVUELTO: "success",
    DEVUELTO_TARDE: "warning",
  };
  return { label: loan.status, color: colors[loan.status] ?? "neutral" };
}

export default function MyLoansPage() {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    apiClient<{ loans: Loan[] }>("/api/loans/my-loans")
      .then(({ data }) => setLoans(data.loans))
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) return <Spinner className="mx-auto mt-12 block" />;
  if (loans.length === 0) {
    return <EmptyState title="Sin préstamos" description="No tenés préstamos registrados." />;
  }

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold text-slate-900">Mis préstamos</h1>
      <div className="grid gap-4">
        {loans.map((loan) => {
          const { label, color } = loanStatus(loan);
          return (
            <Card key={loan.id}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-semibold text-slate-900">{loan.bookCopy.book.title}</h2>
                  <p className="text-sm text-slate-500">Copia: {loan.bookCopy.code}</p>
                  <p className="text-sm text-slate-500">
                    Vencimiento: {new Date(loan.dueDate).toLocaleDateString("es-AR")}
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
