import "server-only";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AppError } from "@/server/utils/AppError";
import { apiResponse } from "@/server/utils/apiResponse";

function formatZodErrors(error: ZodError): string[] {
  return error.errors.map((issue) => {
    const field = issue.path.join(".");
    switch (field) {
      case "email":
        return "El email no es válido.";
      case "password":
        return "La contraseña debe tener al menos 8 caracteres.";
      case "name":
        return "El nombre es obligatorio.";
      default:
        return issue.message;
    }
  });
}

/**
 * Convert any thrown value into a standardized JSON error response.
 */
export function handleError(error: unknown): NextResponse {
  if (error instanceof AppError) {
    return apiResponse.error(error.message, error.statusCode);
  }

  if (error instanceof ZodError) {
    const errors = formatZodErrors(error);
    return apiResponse.error("Datos inválidos", 400, errors);
  }

  if (error instanceof Error) {
    return apiResponse.error(error.message, 500);
  }

  return apiResponse.error("An unexpected error occurred", 500);
}
