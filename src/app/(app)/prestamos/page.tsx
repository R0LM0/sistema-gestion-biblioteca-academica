"use client";

/**
 * Loan management page for librarians and admins.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { apiClient } from "@/lib/apiClient";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Table } from "@/components/ui/Table";
import { TablePagination } from "@/components/ui/TablePagination";
import { Badge } from "@/components/ui/Badge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoanModal } from "@/components/loans/LoanModal";
import { useToast } from "@/components/ui/ToastProvider";
import { Card } from "@/components/ui/Card";
import { IconButton } from "@/components/ui/IconButton";
import { cn } from "@/lib/utils";
import { Undo2 } from "lucide-react";
import type { Loan } from "@/types/domain";
import type { BadgeColor } from "@/components/ui/Badge";
import type { TableColumn } from "@/components/ui/Table";

const PAGE_SIZE = 10;
const LOAN_STATUSES = ["ACTIVO", "DEVUELTO", "DEVUELTO_TARDE", "VENCIDO"] as const;

type LoanStatusFilter = (typeof LOAN_STATUSES)[number];

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("es-AR");
}

function resolveLoanStatus(loan: Loan): { label: LoanStatusFilter; color: BadgeColor } {
  if (loan.status === "ACTIVO" && new Date(loan.dueDate) < new Date()) {
    return { label: "VENCIDO", color: "danger" };
  }
  const colors: Record<LoanStatusFilter, BadgeColor> = {
    ACTIVO: "info",
    DEVUELTO: "success",
    DEVUELTO_TARDE: "warning",
    VENCIDO: "danger",
  };
  return { label: loan.status as LoanStatusFilter, color: colors[loan.status as LoanStatusFilter] ?? "neutral" };
}

function LoanCard({ loan, onReturn }: { loan: Loan; onReturn: (loanId: string) => void }) {
  const { label, color } = resolveLoanStatus(loan);
  const remaining = daysRemaining(loan.dueDate);
  const canReturn = label === "ACTIVO" || label === "VENCIDO";

  return (
    <Card
      className={cn(
        "space-y-3",
        label === "VENCIDO" && "border-l-4 border-l-danger-500 bg-danger-50",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-medium text-surface-900">{loan.user.name}</p>
          <p className="truncate text-xs text-surface-500">{loan.user.email}</p>
        </div>
        <Badge color={color}>{label}</Badge>
      </div>

      <div className="space-y-1">
        <p className="text-sm text-surface-700">
          <span className="font-medium">Libro:</span> {loan.bookCopy.book.title}
        </p>
        <p className="text-sm text-surface-700">
          <span className="font-medium">Copia:</span> {loan.bookCopy.code}
        </p>
        <p className="text-sm text-surface-700">
          <span className="font-medium">Préstamo:</span> {formatDate(loan.loanDate)}
        </p>
        <p className="text-sm text-surface-700">
          <span className="font-medium">Vence:</span> {formatDate(loan.dueDate)}{" "}
          <span
            className={cn(
              "text-xs",
              remaining.isOverdue && "text-danger-600",
              remaining.isWarning && !remaining.isOverdue && "text-warning-600",
              !remaining.isOverdue && !remaining.isWarning && "text-surface-500",
            )}
          >
            ({remaining.text})
          </span>
        </p>
      </div>

      {canReturn && (
        <IconButton
          icon={<Undo2 className="h-4 w-4" />}
          label="Registrar devolución"
          className="w-full"
          onClick={() => onReturn(loan.id)}
        />
      )}
    </Card>
  );
}

function daysRemaining(dueDate: string): { text: string; isOverdue: boolean; isWarning: boolean } {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const due = new Date(dueDate);
  due.setHours(0, 0, 0, 0);

  const diffMs = due.getTime() - now.getTime();
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return { text: `Vencido hace ${Math.abs(diffDays)} día${Math.abs(diffDays) === 1 ? "" : "s"}`, isOverdue: true, isWarning: false };
  }
  if (diffDays === 0) {
    return { text: "Vence hoy", isOverdue: false, isWarning: true };
  }
  return { text: `${diffDays} día${diffDays === 1 ? "" : "s"} restantes`, isOverdue: false, isWarning: diffDays <= 3 };
}

export default function LoansPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { success: toastSuccess, error: toastError } = useToast();

  const statusParam = searchParams.get("status") ?? "";
  const status: LoanStatusFilter | "" = LOAN_STATUSES.includes(statusParam as LoanStatusFilter)
    ? (statusParam as LoanStatusFilter)
    : "";

  const searchParam = searchParams.get("search") ?? "";
  const pageParam = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));

  const [search, setSearch] = useState(searchParam);
  const [debouncedSearch, setDebouncedSearch] = useState(searchParam);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isReturnDialogOpen, setIsReturnDialogOpen] = useState(false);
  const [isReturning, setIsReturning] = useState(false);
  const [selectedLoanId, setSelectedLoanId] = useState<string | null>(null);
  const [isLoanModalOpen, setIsLoanModalOpen] = useState(false);

  const hasMountedRef = useRef(false);

  // Debounce search input by 300ms and sync URL after debounce.
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    const params = new URLSearchParams(window.location.search);
    if (debouncedSearch) {
      params.set("search", debouncedSearch);
    } else {
      params.delete("search");
    }
    params.delete("page");
    router.replace(`${window.location.pathname}?${params.toString()}`, { scroll: false });
  }, [debouncedSearch, router]);

  const fetchLoans = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(pageParam),
        pageSize: String(PAGE_SIZE),
      });
      if (status) params.set("status", status);
      if (debouncedSearch) params.set("search", debouncedSearch);

      const { data } = await apiClient<{
        loans: Loan[];
        total: number;
        page: number;
        pageSize: number;
      }>(`/api/loans?${params.toString()}`);
      setLoans(data.loans);
      setTotal(data.total);
    } catch {
      setLoans([]);
      setTotal(0);
    } finally {
      setIsLoading(false);
    }
  }, [status, debouncedSearch, pageParam]);

  useEffect(() => {
    void fetchLoans();
  }, [fetchLoans]);

  const handleStatusChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set("status", value);
    } else {
      params.delete("status");
    }
    params.delete("page");
    router.replace(`${window.location.pathname}?${params.toString()}`, { scroll: false });
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
  };

  const handlePageChange = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    if (page > 1) {
      params.set("page", String(page));
    } else {
      params.delete("page");
    }
    router.replace(`${window.location.pathname}?${params.toString()}`, { scroll: false });
  };

  const openReturnDialog = (loanId: string) => {
    setSelectedLoanId(loanId);
    setIsReturnDialogOpen(true);
  };

  const handleReturn = async () => {
    if (!selectedLoanId) return;
    setIsReturning(true);
    try {
      await apiClient(`/api/loans/${selectedLoanId}/return`, { method: "POST" });
      toastSuccess("Devolución registrada correctamente");
      setIsReturnDialogOpen(false);
      void fetchLoans();
    } catch (error) {
      toastError(error instanceof Error ? error.message : "Error al registrar la devolución");
    } finally {
      setIsReturning(false);
    }
  };

  const columns = useMemo<TableColumn<Loan>[]>(
    () => [
      {
        key: "user",
        header: "Usuario",
        render: (loan) => (
          <div>
            <p className="font-medium text-surface-900">{loan.user.name}</p>
            <p className="text-xs text-surface-500">{loan.user.email}</p>
          </div>
        ),
      },
      {
        key: "book",
        header: "Libro",
        render: (loan) => loan.bookCopy.book.title,
      },
      {
        key: "copy",
        header: "Copia",
        render: (loan) => loan.bookCopy.code,
      },
      {
        key: "loanDate",
        header: "Fecha préstamo",
        render: (loan) => formatDate(loan.loanDate),
      },
      {
        key: "dueDate",
        header: "Vencimiento",
        render: (loan) => {
          const remaining = daysRemaining(loan.dueDate);
          return (
            <div>
              <p>{formatDate(loan.dueDate)}</p>
              <p
                className={cn(
                  "text-xs",
                  remaining.isOverdue && "text-danger-600",
                  remaining.isWarning && !remaining.isOverdue && "text-warning-600",
                  !remaining.isOverdue && !remaining.isWarning && "text-surface-500",
                )}
              >
                {remaining.text}
              </p>
            </div>
          );
        },
      },
      {
        key: "status",
        header: "Estado",
        render: (loan) => {
          const { label, color } = resolveLoanStatus(loan);
          return <Badge color={color}>{label}</Badge>;
        },
      },
      {
        key: "actions",
        header: "Acciones",
        className: "text-right",
        render: (loan) => {
          const { label } = resolveLoanStatus(loan);
          const canReturn = label === "ACTIVO" || label === "VENCIDO";
          return canReturn ? (
            <IconButton
              icon={<Undo2 className="h-4 w-4" />}
              label="Registrar devolución"
              onClick={() => openReturnDialog(loan.id)}
            />
          ) : null;
        },
      },
    ],
    [],
  );

  return (
    <ProtectedRoute allowedRoles={["ADMIN", "BIBLIOTECARIO"]}>
      <div className="space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-2xl font-bold text-surface-900">Préstamos</h1>
          <Button onClick={() => setIsLoanModalOpen(true)}>Registrar préstamo</Button>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="sm:w-48">
            <label htmlFor="status-filter" className="sr-only">
              Filtrar por estado
            </label>
            <select
              id="status-filter"
              value={status}
              onChange={(event) => handleStatusChange(event.target.value)}
              className={cn(
                "w-full rounded-md border border-surface-300 bg-surface-0 px-3 py-2 text-sm text-surface-900",
                "focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500",
              )}
            >
              <option value="">Todos los estados</option>
              {LOAN_STATUSES.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </div>

          <div className="flex-1">
            <Input
              placeholder="Buscar por nombre o email de usuario..."
              value={search}
              onChange={(event) => handleSearchChange(event.target.value)}
            />
          </div>
        </div>

        <div className="hidden sm:block">
          <Table
            data={loans}
            columns={columns}
            keyExtractor={(loan) => loan.id}
            isLoading={isLoading}
            emptyTitle="Sin préstamos"
            emptyDescription="No se encontraron préstamos con los filtros seleccionados."
            rowClassName={(loan) => {
              const { label } = resolveLoanStatus(loan);
              return label === "VENCIDO"
                ? "border-l-4 border-l-red-500 bg-danger-50"
                : "";
            }}
          />
        </div>

        <div className="grid gap-3 sm:hidden">
          {isLoading ? (
            <p className="py-8 text-center text-surface-500">Cargando...</p>
          ) : loans.length === 0 ? (
            <EmptyState
              title="Sin préstamos"
              description="No se encontraron préstamos con los filtros seleccionados."
            />
          ) : (
            loans.map((loan) => (
              <LoanCard key={loan.id} loan={loan} onReturn={openReturnDialog} />
            ))
          )}
        </div>

        {!isLoading && total > 0 && (
          <TablePagination
            page={pageParam}
            pageSize={PAGE_SIZE}
            total={total}
            onChangePage={handlePageChange}
          />
        )}

        <LoanModal
          isOpen={isLoanModalOpen}
          onClose={() => setIsLoanModalOpen(false)}
          onSuccess={fetchLoans}
        />

        <ConfirmDialog
          isOpen={isReturnDialogOpen}
          onClose={() => setIsReturnDialogOpen(false)}
          onConfirm={handleReturn}
          title="Registrar devolución"
          description="¿Confirmás que querés registrar la devolución de este ejemplar?"
          confirmText="Confirmar devolución"
          variant="primary"
          isLoading={isReturning}
        />
      </div>
    </ProtectedRoute>
  );
}
