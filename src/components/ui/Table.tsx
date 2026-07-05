"use client";

/**
 * Generic typed data table with loading and empty states.
 */

import { cn } from "@/lib/utils";
import { EmptyState } from "@/components/ui/EmptyState";
import { Spinner } from "@/components/ui/Spinner";
import type { ReactNode } from "react";

export type TableColumn<T> = {
  key: string;
  header: string;
  render?: (row: T) => ReactNode;
  className?: string;
};

export type TableProps<T> = {
  data: T[];
  columns: TableColumn<T>[];
  keyExtractor: (row: T) => string;
  isLoading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  className?: string;
  rowClassName?: (row: T) => string;
};

export function Table<T>({
  data,
  columns,
  keyExtractor,
  isLoading = false,
  emptyTitle = "No hay resultados",
  emptyDescription = "No se encontraron elementos para mostrar.",
  className,
  rowClassName,
}: TableProps<T>) {
  if (isLoading) {
    return (
      <div className={cn("flex justify-center py-12", className)}>
        <Spinner />
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className={cn("py-6", className)}>
        <EmptyState title={emptyTitle} description={emptyDescription} />
      </div>
    );
  }

  return (
    <div className={cn("overflow-x-auto rounded-lg border border-surface-200", className)}>
      <table className="w-full text-left text-sm">
        <thead className="bg-surface-50">
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                className="px-4 py-3 font-medium text-surface-700"
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-surface-100">
          {data.map((row) => (
            <tr
              key={keyExtractor(row)}
              className={cn(
                "bg-surface-0 transition-colors duration-150 hover:bg-surface-50",
                rowClassName?.(row),
              )}
            >
              {columns.map((column) => (
                <td
                  key={`${keyExtractor(row)}-${column.key}`}
                  className={cn("px-4 py-3 text-surface-700", column.className)}
                >
                  {column.render
                    ? column.render(row)
                    : (row as Record<string, ReactNode>)[column.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
