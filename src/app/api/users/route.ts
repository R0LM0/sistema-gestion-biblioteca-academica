export const runtime = "nodejs";

import type { NextRequest } from "next/server";
import { withRole } from "@/server/middlewares/withRole";
import { listUsers, createUser } from "@/server/controllers/user.controller";

export const GET = withRole(["ADMIN", "BIBLIOTECARIO"], listUsers) as (
  request: NextRequest,
  context: { params: Promise<Record<string, string>> },
) => Promise<Response>;

export const POST = withRole(["ADMIN"], createUser) as (
  request: NextRequest,
  context: { params: Promise<Record<string, string>> },
) => Promise<Response>;
