export const runtime = "nodejs";

import type { NextRequest } from "next/server";
import { withRole } from "@/server/middlewares/withRole";
import { getUser, updateUser, deleteUser } from "@/server/controllers/user.controller";

export const GET = withRole(["ADMIN"], getUser) as (
  request: NextRequest,
  context: { params?: Promise<Record<string, string>> },
) => Promise<Response>;

export const PUT = withRole(["ADMIN"], updateUser) as (
  request: NextRequest,
  context: { params?: Promise<Record<string, string>> },
) => Promise<Response>;

export const DELETE = withRole(["ADMIN"], deleteUser) as (
  request: NextRequest,
  context: { params?: Promise<Record<string, string>> },
) => Promise<Response>;
