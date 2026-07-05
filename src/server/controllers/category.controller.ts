import "server-only";

/**
 * Category API controller: list, create, read, update, delete.
 */

import type { NextRequest } from "next/server";
import { createCategorySchema, updateCategorySchema } from "@/server/validators/category.validator";
import * as categoryService from "@/server/services/category.service";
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
  if (!id) throw new AppError(400, "Category ID is required");
  return id;
}

function parseListParams(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  return {
    search: searchParams.get("search") ?? undefined,
    page: Math.max(1, parseInt(searchParams.get("page") ?? "1", 10)),
    pageSize: Math.min(100, Math.max(1, parseInt(searchParams.get("pageSize") ?? "10", 10))),
  };
}

export async function listCategories(request: AuthenticatedRequest): Promise<Response> {
  try {
    const result = await categoryService.listCategories(parseListParams(request));
    return apiResponse.success(result, { message: "Categorías obtenidas correctamente" });
  } catch (error) {
    return handleError(error);
  }
}

export async function createCategory(request: AuthenticatedRequest): Promise<Response> {
  try {
    const input = createCategorySchema.parse(await parseJson(request));
    const category = await categoryService.createCategory(input);
    return apiResponse.success({ category }, { message: "Categoría creada correctamente", status: 201 });
  } catch (error) {
    return handleError(error);
  }
}

export async function getCategory(
  request: AuthenticatedRequest,
  context: { params?: Promise<Record<string, string>> },
): Promise<Response> {
  try {
    const category = await categoryService.getCategoryById(await getIdFromParams(context));
    return apiResponse.success({ category }, { message: "Categoría obtenida correctamente" });
  } catch (error) {
    return handleError(error);
  }
}

export async function updateCategory(
  request: AuthenticatedRequest,
  context: { params?: Promise<Record<string, string>> },
): Promise<Response> {
  try {
    const id = await getIdFromParams(context);
    const input = updateCategorySchema.parse(await parseJson(request));
    const category = await categoryService.updateCategory(id, input);
    return apiResponse.success({ category }, { message: "Categoría actualizada correctamente" });
  } catch (error) {
    return handleError(error);
  }
}

export async function deleteCategory(
  request: AuthenticatedRequest,
  context: { params?: Promise<Record<string, string>> },
): Promise<Response> {
  try {
    const category = await categoryService.deleteCategory(await getIdFromParams(context));
    return apiResponse.success({ category }, { message: "Categoría eliminada correctamente" });
  } catch (error) {
    return handleError(error);
  }
}
