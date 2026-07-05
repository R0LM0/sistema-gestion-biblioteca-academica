import "server-only";

/**
 * Book copy API controller: list, create, read, update, status, delete.
 */

import type { NextRequest } from "next/server";
import {
  createBookCopySchema,
  updateBookCopySchema,
  bookCopyStatusSchema,
} from "@/server/validators/bookCopy.validator";
import * as bookCopyService from "@/server/services/bookCopy.service";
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
  if (!id) throw new AppError(400, "Book copy ID is required");
  return id;
}

function parseListParams(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  return {
    bookId: searchParams.get("bookId") ?? undefined,
    status: searchParams.get("status") ?? undefined,
    page: Math.max(1, parseInt(searchParams.get("page") ?? "1", 10)),
    pageSize: Math.min(100, Math.max(1, parseInt(searchParams.get("pageSize") ?? "10", 10))),
  };
}

export async function listBookCopies(request: AuthenticatedRequest): Promise<Response> {
  try {
    const result = await bookCopyService.listBookCopies(parseListParams(request));
    return apiResponse.success(result, { message: "Ejemplares obtenidos correctamente" });
  } catch (error) {
    return handleError(error);
  }
}

export async function createBookCopy(request: AuthenticatedRequest): Promise<Response> {
  try {
    const input = createBookCopySchema.parse(await parseJson(request));
    const copy = await bookCopyService.createBookCopy(input);
    return apiResponse.success({ copy }, { message: "Ejemplar creado correctamente", status: 201 });
  } catch (error) {
    return handleError(error);
  }
}

export async function getBookCopy(
  request: AuthenticatedRequest,
  context: { params?: Promise<Record<string, string>> },
): Promise<Response> {
  try {
    const copy = await bookCopyService.getBookCopyById(await getIdFromParams(context));
    return apiResponse.success({ copy }, { message: "Ejemplar obtenido correctamente" });
  } catch (error) {
    return handleError(error);
  }
}

export async function updateBookCopy(
  request: AuthenticatedRequest,
  context: { params?: Promise<Record<string, string>> },
): Promise<Response> {
  try {
    const id = await getIdFromParams(context);
    const input = updateBookCopySchema.parse(await parseJson(request));
    const copy = await bookCopyService.updateBookCopy(id, input);
    return apiResponse.success({ copy }, { message: "Ejemplar actualizado correctamente" });
  } catch (error) {
    return handleError(error);
  }
}

export async function updateBookCopyStatus(
  request: AuthenticatedRequest,
  context: { params?: Promise<Record<string, string>> },
): Promise<Response> {
  try {
    const id = await getIdFromParams(context);
    const input = bookCopyStatusSchema.parse(await parseJson(request));
    const copy = await bookCopyService.updateBookCopyStatus(id, input);
    return apiResponse.success({ copy }, { message: "Estado del ejemplar actualizado correctamente" });
  } catch (error) {
    return handleError(error);
  }
}

export async function deleteBookCopy(
  request: AuthenticatedRequest,
  context: { params?: Promise<Record<string, string>> },
): Promise<Response> {
  try {
    const copy = await bookCopyService.deleteBookCopy(await getIdFromParams(context));
    return apiResponse.success({ copy }, { message: "Ejemplar eliminado correctamente" });
  } catch (error) {
    return handleError(error);
  }
}
