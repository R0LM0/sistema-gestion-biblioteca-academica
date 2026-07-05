// Book copy status update restricted to ADMIN and BIBLIOTECARIO.
export const runtime = "nodejs";

import type { NextRequest } from "next/server";
import { withRole } from "@/server/middlewares/withRole";
import { updateBookCopyStatus } from "@/server/controllers/bookCopy.controller";

export const PATCH = withRole(["ADMIN", "BIBLIOTECARIO"], updateBookCopyStatus) as (
  request: NextRequest,
  context: { params?: Promise<Record<string, string>> },
) => Promise<Response>;
