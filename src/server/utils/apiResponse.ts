import "server-only";
import { NextResponse } from "next/server";

type SuccessResponse<T> = { success: true; message: string; data: T };
type ErrorResponse = { success: false; message: string; errors: string[] };

/**
 * Standardized JSON response helpers used by all API routes.
 * Matches the project contract: { success, message, data } / { success, message, errors }.
 */
export const apiResponse = {
  success<T>(data: T, options: { message?: string; status?: number } = {}) {
    return NextResponse.json<SuccessResponse<T>>(
      { success: true, message: options.message ?? "Operación realizada correctamente", data },
      { status: options.status ?? 200 },
    );
  },
  error(message: string, status = 500, errors: string[] = []) {
    return NextResponse.json<ErrorResponse>({ success: false, message, errors }, { status });
  },
};
