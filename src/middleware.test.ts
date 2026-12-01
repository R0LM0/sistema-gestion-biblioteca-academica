import fs from "fs";
import path from "path";
import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { config, middleware } from "./middleware";

/** Top-level route folders of the authenticated app, e.g. "admin", "catalogo". */
function appRouteFolders(): string[] {
  const appDir = path.resolve(__dirname, "app/(app)");
  return fs
    .readdirSync(appDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
}

describe("auth middleware", () => {
  it("covers every top-level route of the authenticated app", () => {
    const missing = appRouteFolders().filter(
      (folder) => !config.matcher.includes(`/${folder}/:path*`),
    );
    expect(missing).toEqual([]);
  });

  it("redirects to /login when there is no session cookie", () => {
    const response = middleware(new NextRequest("http://localhost/admin/usuarios"));
    expect(response.status).toBe(307);
    expect(new URL(response.headers.get("location") ?? "").pathname).toBe("/login");
  });

  it("lets a request with a session cookie through", () => {
    const request = new NextRequest("http://localhost/admin/usuarios", {
      headers: { cookie: "biblioteca-auth=token" },
    });
    const response = middleware(request);
    expect(response.headers.get("location")).toBeNull();
  });
});
