/**
 * Empty state message.
 */

import { cn } from "@/lib/utils";

export type EmptyStateProps = React.HTMLAttributes<HTMLDivElement> & {
  title?: string;
  description?: string;
};

export function EmptyState({
  className,
  title = "No hay resultados",
  description = "No se encontraron elementos para mostrar.",
  ...props
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-lg border border-dashed border-surface-300 p-8 text-center",
        className,
      )}
      {...props}
    >
      <h3 className="text-base font-semibold text-surface-900">{title}</h3>
      <p className="mt-1 text-sm text-surface-500">{description}</p>
    </div>
  );
}
