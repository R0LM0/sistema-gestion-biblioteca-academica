"use client";

/**
 * Admin index page: redirect to the users management page.
 */

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AdminIndexPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/admin/usuarios");
  }, [router]);

  return null;
}
