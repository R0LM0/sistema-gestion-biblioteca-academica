import "server-only";
import type { NextRequest } from "next/server";
import { verifyToken, type JwtTokenPayload } from "@/server/utils/jwt";
import { AppError } from "@/server/utils/AppError";
import { handleError } from "@/server/middlewares/handleError";

export type AuthenticatedRequest = NextRequest & {
  user: JwtTokenPayload;
};

type RouteHandler = (
  request: AuthenticatedRequest,
  context: { params?: Promise<Record<string, string>> },
) => Promise<Response>;

/**
 * Verify the Bearer token, attach the user payload to the request,
 * and call the protected route handler.
 */
export function withAuth(handler: RouteHandler): RouteHandler {
  return async (request, context) => {
    try {
      const authHeader = request.headers.get("authorization");
      if (!authHeader) {
        throw new AppError(401, "Missing authorization header");
      }

      const [scheme, token] = authHeader.split(" ");
      if (scheme !== "Bearer" || !token) {
        throw new AppError(401, "Invalid authorization header");
      }

      const payload = verifyToken(token);
      const authenticatedRequest = Object.assign(request, { user: payload });

      return await handler(authenticatedRequest, context);
    } catch (error) {
      return handleError(error);
    }
  };
}
