// Book status toggle restricted to ADMIN and BIBLIOTECARIO.
export const runtime = "nodejs";

import type { NextRequest } from "next/server";
import { withRole } from "@/server/middlewares/withRole";
import { updateBookStatus } from "@/server/controllers/book.controller";

export const PATCH = withRole(["ADMIN", "BIBLIOTECARIO"], updateBookStatus) as (
  request: NextRequest,
  context: { params?: Promise<Record<string, string>> },
) => Promise<Response>;
