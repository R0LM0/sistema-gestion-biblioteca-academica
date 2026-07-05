// Dashboard summary KPIs. Restricted to ADMIN and BIBLIOTECARIO.
export const runtime = "nodejs";

import type { NextRequest } from "next/server";
import { withRole } from "@/server/middlewares/withRole";
import { getSummary } from "@/server/controllers/dashboard.controller";

export const GET = withRole(["ADMIN", "BIBLIOTECARIO"], getSummary) as (
  request: NextRequest,
  context: { params: Promise<Record<string, string>> },
) => Promise<Response>;
