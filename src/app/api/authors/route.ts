// List/read authors for any authenticated user; mutations restricted to ADMIN/BIBLIOTECARIO.
export const runtime = "nodejs";
import type { NextRequest } from "next/server";
import { withAuth } from "@/server/middlewares/withAuth";
import { withRole } from "@/server/middlewares/withRole";
import { listAuthors, createAuthor } from "@/server/controllers/author.controller";

export const GET = withAuth(listAuthors) as (request: NextRequest,   context: { params: Promise<Record<string, string>> }) => Promise<Response>;
export const POST = withRole(["ADMIN", "BIBLIOTECARIO"], createAuthor) as (request: NextRequest,   context: { params: Promise<Record<string, string>> }) => Promise<Response>;
