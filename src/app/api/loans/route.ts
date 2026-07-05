// Loan list and creation. Restricted to ADMIN and BIBLIOTECARIO.
export const runtime = "nodejs";

import type { NextRequest } from "next/server";
import { withRole } from "@/server/middlewares/withRole";
import { listLoans, createLoan } from "@/server/controllers/loan.controller";

export const GET = withRole(["ADMIN", "BIBLIOTECARIO"], listLoans) as (
  request: NextRequest,
  context: { params: Promise<Record<string, string>> },
) => Promise<Response>;

export const POST = withRole(["ADMIN", "BIBLIOTECARIO"], createLoan) as (
  request: NextRequest,
  context: { params: Promise<Record<string, string>> },
) => Promise<Response>;
