// Single book copy resource; read for any authenticated user, mutations restricted to ADMIN/BIBLIOTECARIO.
export const runtime = "nodejs";

import type { NextRequest } from "next/server";
import { withAuth } from "@/server/middlewares/withAuth";
import { withRole } from "@/server/middlewares/withRole";
import { getBookCopy, updateBookCopy, deleteBookCopy } from "@/server/controllers/bookCopy.controller";

export const GET = withAuth(getBookCopy) as (
  request: NextRequest,
  context: { params?: Promise<Record<string, string>> },
) => Promise<Response>;

export const PUT = withRole(["ADMIN", "BIBLIOTECARIO"], updateBookCopy) as (
  request: NextRequest,
  context: { params?: Promise<Record<string, string>> },
) => Promise<Response>;

export const DELETE = withRole(["ADMIN", "BIBLIOTECARIO"], deleteBookCopy) as (
  request: NextRequest,
  context: { params?: Promise<Record<string, string>> },
) => Promise<Response>;
