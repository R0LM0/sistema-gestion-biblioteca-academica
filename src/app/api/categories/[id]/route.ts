// Single category resource; read for any authenticated user, mutations restricted to ADMIN/BIBLIOTECARIO.
export const runtime = "nodejs";
import type { NextRequest } from "next/server";
import { withAuth } from "@/server/middlewares/withAuth";
import { withRole } from "@/server/middlewares/withRole";
import { getCategory, updateCategory, deleteCategory } from "@/server/controllers/category.controller";

export const GET = withAuth(getCategory) as (request: NextRequest,   context: { params: Promise<Record<string, string>> }) => Promise<Response>;
export const PUT = withRole(["ADMIN", "BIBLIOTECARIO"], updateCategory) as (request: NextRequest,   context: { params: Promise<Record<string, string>> }) => Promise<Response>;
export const DELETE = withRole(["ADMIN", "BIBLIOTECARIO"], deleteCategory) as (request: NextRequest,   context: { params: Promise<Record<string, string>> }) => Promise<Response>;
