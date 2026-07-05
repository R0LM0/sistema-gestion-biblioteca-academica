// Single book resource. GET includes copies; PUT restricted.
export const runtime = "nodejs";

import type { NextRequest } from "next/server";
import { withAuth } from "@/server/middlewares/withAuth";
import { withRole } from "@/server/middlewares/withRole";
import { getBook, updateBook } from "@/server/controllers/book.controller";

export const GET = withAuth(getBook) as (
  request: NextRequest,
  context: { params?: Promise<Record<string, string>> },
) => Promise<Response>;

export const PUT = withRole(["ADMIN", "BIBLIOTECARIO"], updateBook) as (
  request: NextRequest,
  context: { params?: Promise<Record<string, string>> },
) => Promise<Response>;
