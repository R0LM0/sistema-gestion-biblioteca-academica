import "server-only";

/**
 * Author API controller: list, create, read, update, delete.
 */

import type { NextRequest } from "next/server";
import { createAuthorSchema, updateAuthorSchema } from "@/server/validators/author.validator";
import * as authorService from "@/server/services/author.service";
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
  if (!id) throw new AppError(400, "Author ID is required");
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

export async function listAuthors(request: AuthenticatedRequest): Promise<Response> {
  try {
    const result = await authorService.listAuthors(parseListParams(request));
    return apiResponse.success(result, { message: "Autores obtenidos correctamente" });
  } catch (error) {
    return handleError(error);
  }
}

export async function createAuthor(request: AuthenticatedRequest): Promise<Response> {
  try {
    const input = createAuthorSchema.parse(await parseJson(request));
    const author = await authorService.createAuthor(input);
    return apiResponse.success({ author }, { message: "Autor creado correctamente", status: 201 });
  } catch (error) {
    return handleError(error);
  }
}

export async function getAuthor(
  request: AuthenticatedRequest,
  context: { params?: Promise<Record<string, string>> },
): Promise<Response> {
  try {
    const author = await authorService.getAuthorById(await getIdFromParams(context));
    return apiResponse.success({ author }, { message: "Autor obtenido correctamente" });
  } catch (error) {
    return handleError(error);
  }
}

export async function updateAuthor(
  request: AuthenticatedRequest,
  context: { params?: Promise<Record<string, string>> },
): Promise<Response> {
  try {
    const id = await getIdFromParams(context);
    const input = updateAuthorSchema.parse(await parseJson(request));
    const author = await authorService.updateAuthor(id, input);
    return apiResponse.success({ author }, { message: "Autor actualizado correctamente" });
  } catch (error) {
    return handleError(error);
  }
}

export async function deleteAuthor(
  request: AuthenticatedRequest,
  context: { params?: Promise<Record<string, string>> },
): Promise<Response> {
  try {
    const author = await authorService.deleteAuthor(await getIdFromParams(context));
    return apiResponse.success({ author }, { message: "Autor eliminado correctamente" });
  } catch (error) {
    return handleError(error);
  }
}
