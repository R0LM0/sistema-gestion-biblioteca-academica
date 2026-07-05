"use client";

/**
 * Book cover image derived from ISBN via Open Library Covers API,
 * with a graceful placeholder fallback when no cover is available.
 */

import { useMemo, useState } from "react";
import { BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

type BookCoverSize = "sm" | "md" | "lg";

type BookCoverProps = {
  isbn: string;
  title: string;
  coverUrl?: string | null;
  size?: BookCoverSize;
  className?: string;
};

const SIZE_CLASSES: Record<BookCoverSize, string> = {
  sm: "w-16",
  md: "w-full",
  lg: "w-48",
};

/** Returns a compact ISBN suitable for the Open Library URL. */
function normalizeIsbn(isbn: string): string {
  return isbn.replace(/[^0-9Xx]/g, "");
}

/** Generates readable initials from the book title. */
function getInitials(title: string): string {
  const words = title.trim().split(/\s+/).filter(Boolean);
  const first = words[0]?.[0] ?? "";
  const second = words[1]?.[0] ?? "";
  return `${first}${second}`.toUpperCase();
}

export function BookCover({ isbn, title, coverUrl, size = "md", className }: BookCoverProps) {
  const [hasError, setHasError] = useState(false);

  const imageSrc = useMemo(() => {
    if (coverUrl) return coverUrl;
    const compact = normalizeIsbn(isbn);
    if (!compact) return null;
    return `https://covers.openlibrary.org/b/isbn/${compact}-M.jpg?default=false`;
  }, [coverUrl, isbn]);

  const showPlaceholder = hasError || !imageSrc;
  const initials = useMemo(() => getInitials(title), [title]);

  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden rounded-md shadow-sm",
        "bg-gradient-to-br from-primary-100 to-primary-300",
        "flex flex-col items-center justify-center text-center",
        "aspect-[2/3]",
        SIZE_CLASSES[size],
        className,
      )}
      aria-label={`Portada de ${title}`}
    >
      {showPlaceholder ? (
        <div className="flex flex-col items-center justify-center gap-2 p-2">
          <BookOpen className="h-1/4 w-1/4 text-primary-700/60" strokeWidth={1.5} />
          <span className="line-clamp-2 text-xs font-semibold tracking-wide text-primary-900/80">
            {initials || title}
          </span>
        </div>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imageSrc}
          alt={`Portada de ${title}`}
          loading="lazy"
          className="h-full w-full object-cover"
          onError={() => setHasError(true)}
        />
      )}
    </div>
  );
}
