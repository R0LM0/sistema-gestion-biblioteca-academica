// Loan return endpoint. Restricted to ADMIN and BIBLIOTECARIO.
export const runtime = "nodejs";

import type { NextRequest } from "next/server";
import { withRole } from "@/server/middlewares/withRole";
import { returnLoan } from "@/server/controllers/loan.controller";

export const POST = withRole(["ADMIN", "BIBLIOTECARIO"], returnLoan) as (
  request: NextRequest,
  context: { params: Promise<Record<string, string>> },
) => Promise<Response>;
