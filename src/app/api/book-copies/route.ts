// Book copy inventory list and creation. GET is open to any authenticated user; POST restricted.
export const runtime = "nodejs";

import type { NextRequest } from "next/server";
import { withAuth } from "@/server/middlewares/withAuth";
import { withRole } from "@/server/middlewares/withRole";
import { listBookCopies, createBookCopy } from "@/server/controllers/bookCopy.controller";

export const GET = withAuth(listBookCopies) as (
  request: NextRequest,
  context: { params?: Promise<Record<string, string>> },
) => Promise<Response>;

export const POST = withRole(["ADMIN", "BIBLIOTECARIO"], createBookCopy) as (
  request: NextRequest,
  context: { params?: Promise<Record<string, string>> },
) => Promise<Response>;
