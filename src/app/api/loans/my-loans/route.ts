// Own loans endpoint for any authenticated user.
export const runtime = "nodejs";

import type { NextRequest } from "next/server";
import { withAuth } from "@/server/middlewares/withAuth";
import { myLoans } from "@/server/controllers/loan.controller";

export const GET = withAuth(myLoans) as (
  request: NextRequest,
  context: { params: Promise<Record<string, string>> },
) => Promise<Response>;
