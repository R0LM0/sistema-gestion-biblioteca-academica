// Book catalog list and creation. GET is open to any authenticated user; POST restricted.
export const runtime = "nodejs";

import type { NextRequest } from "next/server";
import { withAuth } from "@/server/middlewares/withAuth";
import { withRole } from "@/server/middlewares/withRole";
import { listBooks, createBook } from "@/server/controllers/book.controller";

export const GET = withAuth(listBooks) as (
  request: NextRequest,
  context: { params?: Promise<Record<string, string>> },
) => Promise<Response>;

export const POST = withRole(["ADMIN", "BIBLIOTECARIO"], createBook) as (
  request: NextRequest,
  context: { params?: Promise<Record<string, string>> },
) => Promise<Response>;
