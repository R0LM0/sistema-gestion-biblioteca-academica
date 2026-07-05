import "server-only";

import type { NextRequest } from "next/server";
import { Role } from "@prisma/client";
import { createUserSchema, updateUserSchema, statusSchema } from "@/server/validators/user.validator";
import * as userService from "@/server/services/user.service";
import { ROLE } from "@/types/auth";
import { apiResponse } from "@/server/utils/apiResponse";
import { AppError } from "@/server/utils/AppError";
import { handleError } from "@/server/middlewares/handleError";
import type { AuthenticatedRequest } from "@/server/middlewares/withAuth";

async function parseJson(request: NextRequest): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new AppError(400, "Invalid JSON body");
  }
}

async function getIdFromParams(context: { params?: Promise<Record<string, string>> }): Promise<string> {
  const params = await context.params;
  const id = params?.id;
  if (!id) {
    throw new AppError(400, "User ID is required");
  }
  return id;
}

/**
 * GET /api/users
 */
export async function listUsers(request: AuthenticatedRequest): Promise<Response> {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") ?? undefined;
    const roleParam = searchParams.get("role") ?? undefined;
    const role =
      roleParam && (ROLE as readonly string[]).includes(roleParam) ? (roleParam as Role) : undefined;
    const page = parseInt(searchParams.get("page") ?? "1", 10);
    const pageSize = parseInt(searchParams.get("pageSize") ?? "10", 10);

    const result = await userService.listUsers({ search, role, page, pageSize });
    return apiResponse.success(result, { message: "Usuarios obtenidos correctamente" });
  } catch (error) {
    return handleError(error);
  }
}

/**
 * POST /api/users
 */
export async function createUser(request: AuthenticatedRequest): Promise<Response> {
  try {
    const body = await parseJson(request);
    const input = createUserSchema.parse(body);
    const user = await userService.createUser(input);
    return apiResponse.success({ user }, { message: "Usuario creado correctamente", status: 201 });
  } catch (error) {
    return handleError(error);
  }
}

/**
 * GET /api/users/[id]
 */
export async function getUser(
  request: AuthenticatedRequest,
  context: { params?: Promise<Record<string, string>> },
): Promise<Response> {
  try {
    const id = await getIdFromParams(context);
    const user = await userService.getUserById(id);
    return apiResponse.success({ user }, { message: "Usuario obtenido correctamente" });
  } catch (error) {
    return handleError(error);
  }
}

/**
 * PUT /api/users/[id]
 */
export async function updateUser(
  request: AuthenticatedRequest,
  context: { params?: Promise<Record<string, string>> },
): Promise<Response> {
  try {
    const id = await getIdFromParams(context);
    const body = await parseJson(request);
    const input = updateUserSchema.parse(body);
    const user = await userService.updateUser(id, input, request.user.userId);
    return apiResponse.success({ user }, { message: "Usuario actualizado correctamente" });
  } catch (error) {
    return handleError(error);
  }
}

/**
 * DELETE /api/users/[id]
 */
export async function deleteUser(
  request: AuthenticatedRequest,
  context: { params?: Promise<Record<string, string>> },
): Promise<Response> {
  try {
    const id = await getIdFromParams(context);
    const user = await userService.deleteUser(id, request.user.userId);
    return apiResponse.success({ user }, { message: "Usuario eliminado correctamente" });
  } catch (error) {
    return handleError(error);
  }
}

/**
 * PATCH /api/users/[id]/status
 */
export async function updateStatus(
  request: AuthenticatedRequest,
  context: { params?: Promise<Record<string, string>> },
): Promise<Response> {
  try {
    const id = await getIdFromParams(context);
    const body = await parseJson(request);
    const { isActive } = statusSchema.parse(body);
    const user = await userService.toggleStatus(id, isActive, request.user.userId);
    return apiResponse.success({ user }, { message: "Estado actualizado correctamente" });
  } catch (error) {
    return handleError(error);
  }
}
