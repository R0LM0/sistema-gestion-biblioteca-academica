import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Edge middleware that superficially redirects unauthenticated users away
 * from app pages. The real authorization check happens in API handlers.
 */
export function middleware(request: NextRequest) {
  const auth = request.cookies.get("biblioteca-auth")?.value;
  if (!auth) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

// Every top-level route under src/app/(app) must be listed here (a test enforces it).
export const config = {
  matcher: [
    "/dashboard/:path*",
    "/catalogo/:path*",
    "/mis-prestamos/:path*",
    "/prestamos/:path*",
    "/libros/:path*",
    "/admin/:path*",
  ],
};
