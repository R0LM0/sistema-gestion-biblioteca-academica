import "server-only";

/**
 * Book API controller: list, create, read, update, status toggle.
 */

import type { NextRequest } from "next/server";
import { createBookSchema, updateBookSchema, bookStatusSchema } from "@/server/validators/book.validator";
import * as bookService from "@/server/services/book.service";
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
  if (!id) throw new AppError(400, "Book ID is required");
  return id;
}

function parseBooleanParam(value: string | null): boolean | undefined {
  if (value === null) return undefined;
  const normalized = value.toLowerCase();
  if (["true", "1", "active"].includes(normalized)) return true;
  if (["false", "0", "inactive"].includes(normalized)) return false;
  return undefined;
}

function parseListParams(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  return {
    search: searchParams.get("search") ?? undefined,
    categoryId: searchParams.get("categoryId") ?? undefined,
    authorId: searchParams.get("authorId") ?? undefined,
    status: parseBooleanParam(searchParams.get("status")),
    page: Math.max(1, parseInt(searchParams.get("page") ?? "1", 10)),
    pageSize: Math.min(100, Math.max(1, parseInt(searchParams.get("pageSize") ?? "10", 10))),
  };
}

export async function listBooks(request: AuthenticatedRequest): Promise<Response> {
  try {
    const result = await bookService.listBooks(parseListParams(request));
    return apiResponse.success(result, { message: "Libros obtenidos correctamente" });
  } catch (error) {
    return handleError(error);
  }
}

export async function createBook(request: AuthenticatedRequest): Promise<Response> {
  try {
    const input = createBookSchema.parse(await parseJson(request));
    const { book, copies } = await bookService.createBook(input);
    return apiResponse.success({ book, copies }, { message: "Libro creado correctamente", status: 201 });
  } catch (error) {
    return handleError(error);
  }
}

export async function getBook(
  request: AuthenticatedRequest,
  context: { params?: Promise<Record<string, string>> },
): Promise<Response> {
  try {
    const book = await bookService.getBookById(await getIdFromParams(context));
    return apiResponse.success({ book }, { message: "Libro obtenido correctamente" });
  } catch (error) {
    return handleError(error);
  }
}

export async function updateBook(
  request: AuthenticatedRequest,
  context: { params?: Promise<Record<string, string>> },
): Promise<Response> {
  try {
    const id = await getIdFromParams(context);
    const input = updateBookSchema.parse(await parseJson(request));
    const book = await bookService.updateBook(id, input);
    return apiResponse.success({ book }, { message: "Libro actualizado correctamente" });
  } catch (error) {
    return handleError(error);
  }
}

export async function updateBookStatus(
  request: AuthenticatedRequest,
  context: { params?: Promise<Record<string, string>> },
): Promise<Response> {
  try {
    const id = await getIdFromParams(context);
    const { isActive } = bookStatusSchema.parse(await parseJson(request));
    const book = await bookService.toggleStatus(id, isActive);
    return apiResponse.success({ book }, { message: "Estado del libro actualizado correctamente" });
  } catch (error) {
    return handleError(error);
  }
}
