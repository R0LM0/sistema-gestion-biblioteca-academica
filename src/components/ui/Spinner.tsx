/**
 * Loading spinner.
 */

import { cn } from "@/lib/utils";

export type SpinnerProps = React.HTMLAttributes<HTMLSpanElement>;

export function Spinner({ className, ...props }: SpinnerProps) {
  return (
    <span
      className={cn(
        "inline-block h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent",
        className,
      )}
      role="status"
      aria-label="Cargando"
      {...props}
    />
  );
}
