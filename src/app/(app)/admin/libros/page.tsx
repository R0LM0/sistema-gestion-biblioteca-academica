"use client";

/**
 * Admin books entry point: the real book management lives at /libros.
 */

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AdminBooksRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/libros");
  }, [router]);

  return null;
}
