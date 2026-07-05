export const runtime = "nodejs";

import type { NextRequest } from "next/server";
import { withAuth } from "@/server/middlewares/withAuth";
import { logout } from "@/server/controllers/auth.controller";

export const POST = withAuth(logout) as (
  request: NextRequest,
  context: { params?: Promise<Record<string, string>> },
) => Promise<Response>;
