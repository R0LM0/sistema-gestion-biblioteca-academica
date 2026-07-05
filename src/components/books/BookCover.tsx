"use client";

/**
 * Book cover image derived from ISBN via Open Library Covers API,
 * with an optional Google Books fallback and a graceful placeholder.
 */

import { useEffect, useMemo, useRef, useState } from "react";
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

/** Minimal shape of the Google Books volume response we care about. */
type GoogleBooksVolume = {
  volumeInfo?: {
    imageLinks?: {
      smallThumbnail?: string;
      thumbnail?: string;
    };
  };
};

type GoogleBooksResponse = {
  items?: GoogleBooksVolume[];
};

/** In-memory cache so we don't hit Google Books repeatedly for the same ISBN. */
const googleBooksCache = new Map<string, string | null>();

/** Returns a compact ISBN suitable for cover APIs. */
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

/**
 * Extracts the best available cover URL from a Google Books response.
 * Prefers HTTPS and bumps the zoom level for better resolution when possible.
 */
function extractGoogleCover(response: GoogleBooksResponse): string | null {
  const link = response.items?.[0]?.volumeInfo?.imageLinks?.thumbnail
    ?? response.items?.[0]?.volumeInfo?.imageLinks?.smallThumbnail
    ?? null;

  if (!link) return null;
  return link.replace(/^http:\/\//, "https://").replace(/&zoom=\d/, "&zoom=2");
}

async function fetchGoogleCover(isbn: string): Promise<string | null> {
  const cached = googleBooksCache.get(isbn);
  if (cached !== undefined) return cached;

  try {
    const response = await fetch(
      `https://www.googleapis.com/books/v1/volumes?q=isbn:${isbn}`,
      { signal: AbortSignal.timeout(5000) },
    );
    if (!response.ok) throw new Error("Google Books request failed");

    const data = (await response.json()) as GoogleBooksResponse;
    const cover = extractGoogleCover(data);
    googleBooksCache.set(isbn, cover);
    return cover;
  } catch {
    googleBooksCache.set(isbn, null);
    return null;
  }
}

export function BookCover({ isbn, title, coverUrl, size = "md", className }: BookCoverProps) {
  const [hasOpenLibraryError, setHasOpenLibraryError] = useState(false);
  const [googleCover, setGoogleCover] = useState<string | null>(null);
  const [isSearchingGoogle, setIsSearchingGoogle] = useState(false);
  const hasFetchedGoogle = useRef(false);

  const compactIsbn = useMemo(() => normalizeIsbn(isbn), [isbn]);

  const openLibrarySrc = useMemo(() => {
    if (coverUrl) return null;
    if (!compactIsbn) return null;
    return `https://covers.openlibrary.org/b/isbn/${compactIsbn}-M.jpg?default=false`;
  }, [coverUrl, compactIsbn]);

  useEffect(() => {
    if (!hasOpenLibraryError || isSearchingGoogle || hasFetchedGoogle.current) return;
    if (coverUrl) return;
    if (!compactIsbn) return;

    hasFetchedGoogle.current = true;
    setIsSearchingGoogle(true);
    fetchGoogleCover(compactIsbn)
      .then((url) => setGoogleCover(url))
      .finally(() => setIsSearchingGoogle(false));
  }, [hasOpenLibraryError, compactIsbn, coverUrl, isSearchingGoogle]);

  const activeSrc = coverUrl ?? googleCover ?? openLibrarySrc;
  const showPlaceholder = !activeSrc || (hasOpenLibraryError && !googleCover && !isSearchingGoogle);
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
          src={activeSrc}
          alt={`Portada de ${title}`}
          loading="lazy"
          className="h-full w-full object-cover"
          onError={() => setHasOpenLibraryError(true)}
        />
      )}
    </div>
  );
}
