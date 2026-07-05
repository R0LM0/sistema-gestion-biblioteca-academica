import "server-only";

import type { NextRequest } from "next/server";
import { registerSchema, loginSchema } from "@/server/validators/auth.validator";
import * as authService from "@/server/services/auth.service";
import { apiResponse } from "@/server/utils/apiResponse";
import { AppError } from "@/server/utils/AppError";
import { handleError } from "@/server/middlewares/handleError";
import { checkRateLimit } from "@/server/utils/rateLimit";
import type { AuthenticatedRequest } from "@/server/middlewares/withAuth";

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? "unknown";
}

async function parseJson(request: NextRequest): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new AppError(400, "Invalid JSON body");
  }
}

/**
 * POST /api/auth/register
 */
export async function register(request: NextRequest): Promise<Response> {
  try {
    const body = await parseJson(request);
    const input = registerSchema.parse(body);
    const user = await authService.register(input);
    return apiResponse.success({ user }, { message: "Usuario registrado correctamente", status: 201 });
  } catch (error) {
    return handleError(error);
  }
}

/**
 * POST /api/auth/login
 */
export async function login(request: NextRequest): Promise<Response> {
  try {
    checkRateLimit(getClientIp(request));
    const body = await parseJson(request);
    const input = loginSchema.parse(body);
    const { user, token } = await authService.login(input);
    return apiResponse.success({ user, token }, { message: "Inicio de sesión exitoso" });
  } catch (error) {
    return handleError(error);
  }
}

/**
 * GET /api/auth/me
 */
export async function me(request: AuthenticatedRequest): Promise<Response> {
  try {
    const user = await authService.me(request.user.userId);
    return apiResponse.success({ user }, { message: "Perfil obtenido correctamente" });
  } catch (error) {
    return handleError(error);
  }
}

/**
 * POST /api/auth/logout
 * Server-side no-op; the client removes the token from localStorage.
 */
export async function logout(_request: AuthenticatedRequest): Promise<Response> {
  return apiResponse.success(null, { message: "Sesión cerrada correctamente" });
}
