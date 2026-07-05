import "server-only";
import { withAuth, type AuthenticatedRequest } from "@/server/middlewares/withAuth";
import { AppError } from "@/server/utils/AppError";
import type { Role } from "@/types/auth";

type RouteHandler = (
  request: AuthenticatedRequest,
  context: { params?: Promise<Record<string, string>> },
) => Promise<Response>;

/**
 * Restrict a route to the given roles after authenticating the request.
 */
export function withRole(allowedRoles: Role[], handler: RouteHandler): RouteHandler {
  return withAuth(async (request, context) => {
    if (!allowedRoles.includes(request.user.role)) {
      throw new AppError(403, "Forbidden: insufficient permissions");
    }

    return handler(request, context);
  });
}
