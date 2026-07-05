import "server-only";

/**
 * Loan API controller: list, create, return, own loans.
 */

import type { NextRequest } from "next/server";
import { createLoanSchema, loanStatusSchema } from "@/server/validators/loan.validator";
import * as loanService from "@/server/services/loan.service";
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
  if (!id) throw new AppError(400, "Loan ID is required");
  return id;
}

function parseListParams(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const statusParam = searchParams.get("status") ?? undefined;

  let status: string | undefined;
  if (statusParam) {
    const parsed = loanStatusSchema.safeParse({ status: statusParam });
    if (parsed.success) status = parsed.data.status;
  }

  return {
    userId: searchParams.get("userId") ?? undefined,
    search: searchParams.get("search") ?? undefined,
    status,
    page: Math.max(1, parseInt(searchParams.get("page") ?? "1", 10)),
    pageSize: Math.min(100, Math.max(1, parseInt(searchParams.get("pageSize") ?? "10", 10))),
  };
}

export async function listLoans(request: AuthenticatedRequest): Promise<Response> {
  try {
    const result = await loanService.list(parseListParams(request));
    return apiResponse.success(result, { message: "Préstamos obtenidos correctamente" });
  } catch (error) {
    return handleError(error);
  }
}

export async function createLoan(request: AuthenticatedRequest): Promise<Response> {
  try {
    const body = createLoanSchema.parse(await parseJson(request));
    const dueDate = body.dueDate ? new Date(body.dueDate) : undefined;
    const loan = await loanService.create(body.userId, body.bookCopyId, dueDate);
    return apiResponse.success({ loan }, { message: "Préstamo creado correctamente", status: 201 });
  } catch (error) {
    return handleError(error);
  }
}

export async function returnLoan(
  request: AuthenticatedRequest,
  context: { params?: Promise<Record<string, string>> },
): Promise<Response> {
  try {
    const loan = await loanService.returnLoan(await getIdFromParams(context));
    return apiResponse.success({ loan }, { message: "Préstamo devuelto correctamente" });
  } catch (error) {
    return handleError(error);
  }
}

export async function myLoans(request: AuthenticatedRequest): Promise<Response> {
  try {
    const loans = await loanService.myLoans(request.user.userId);
    return apiResponse.success({ loans }, { message: "Mis préstamos obtenidos correctamente" });
  } catch (error) {
    return handleError(error);
  }
}
