import "server-only";
import { NextResponse } from "next/server";
import { AppError } from "@/server/utils/AppError";
import { apiResponse } from "@/server/utils/apiResponse";

/**
 * Convert any thrown value into a standardized JSON error response.
 */
export function handleError(error: unknown): NextResponse {
  if (error instanceof AppError) {
    return apiResponse.error(error.message, error.statusCode);
  }

  if (error instanceof Error) {
    return apiResponse.error(error.message, 500);
  }

  return apiResponse.error("An unexpected error occurred", 500);
}
