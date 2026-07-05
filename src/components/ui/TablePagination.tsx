"use client";

/**
 * Pagination controls for the generic Table.
 */

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { ChevronLeft, ChevronRight } from "lucide-react";

export type TablePaginationProps = {
  page: number;
  pageSize: number;
  total: number;
  onChangePage: (page: number) => void;
  className?: string;
};

export function TablePagination({
  page,
  pageSize,
  total,
  onChangePage,
  className,
}: TablePaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);

  if (total === 0) return null;

  return (
    <div
      className={cn(
        "flex items-center justify-between border-t border-surface-200 px-4 py-3",
        className,
      )}
    >
      <p className="text-sm text-surface-600">
        Mostrando <span className="font-medium">{start}</span>–
        <span className="font-medium">{end}</span> de{" "}
        <span className="font-medium">{total}</span> resultados
      </p>
      <div className="flex items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onChangePage(page - 1)}
          disabled={page <= 1}
          aria-label="Página anterior"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span className="text-sm text-surface-600">
          Página {page} de {totalPages}
        </span>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onChangePage(page + 1)}
          disabled={page >= totalPages}
          aria-label="Página siguiente"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
