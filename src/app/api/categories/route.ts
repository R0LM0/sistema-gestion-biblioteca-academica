// List/read categories for any authenticated user; mutations restricted to ADMIN/BIBLIOTECARIO.
export const runtime = "nodejs";
import type { NextRequest } from "next/server";
import { withAuth } from "@/server/middlewares/withAuth";
import { withRole } from "@/server/middlewares/withRole";
import { listCategories, createCategory } from "@/server/controllers/category.controller";

export const GET = withAuth(listCategories) as (request: NextRequest,   context: { params: Promise<Record<string, string>> }) => Promise<Response>;
export const POST = withRole(["ADMIN", "BIBLIOTECARIO"], createCategory) as (request: NextRequest,   context: { params: Promise<Record<string, string>> }) => Promise<Response>;
