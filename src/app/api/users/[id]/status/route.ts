export const runtime = "nodejs";

import type { NextRequest } from "next/server";
import { withRole } from "@/server/middlewares/withRole";
import { updateStatus } from "@/server/controllers/user.controller";

export const PATCH = withRole(["ADMIN"], updateStatus) as (
  request: NextRequest,
  context: { params?: Promise<Record<string, string>> },
) => Promise<Response>;
