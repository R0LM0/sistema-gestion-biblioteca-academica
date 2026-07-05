/**
 * Reusable card container.
 */

import { cn } from "@/lib/utils";

export type CardProps = React.HTMLAttributes<HTMLDivElement>;

export function Card({ className, children, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-lg border border-surface-200 bg-surface-0 p-4 shadow-sm",
        "transition-shadow duration-150",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
