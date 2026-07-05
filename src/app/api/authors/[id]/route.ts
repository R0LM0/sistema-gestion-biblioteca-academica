// Single author resource; read for any authenticated user, mutations restricted to ADMIN/BIBLIOTECARIO.
export const runtime = "nodejs";
import type { NextRequest } from "next/server";
import { withAuth } from "@/server/middlewares/withAuth";
import { withRole } from "@/server/middlewares/withRole";
import { getAuthor, updateAuthor, deleteAuthor } from "@/server/controllers/author.controller";

export const GET = withAuth(getAuthor) as (request: NextRequest,   context: { params: Promise<Record<string, string>> }) => Promise<Response>;
export const PUT = withRole(["ADMIN", "BIBLIOTECARIO"], updateAuthor) as (request: NextRequest,   context: { params: Promise<Record<string, string>> }) => Promise<Response>;
export const DELETE = withRole(["ADMIN", "BIBLIOTECARIO"], deleteAuthor) as (request: NextRequest,   context: { params: Promise<Record<string, string>> }) => Promise<Response>;
