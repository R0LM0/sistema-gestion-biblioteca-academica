import fs from "fs";
import path from "path";
import { describe, expect, it } from "vitest";

const appDir = path.resolve(__dirname, "app/(app)");

/** True when a route folder gates itself with `allowedRoles` in its layout or page. */
function declaresRoleGate(folder: string): boolean {
  return ["layout.tsx", "page.tsx"].some((file) => {
    const target = path.join(appDir, folder, file);
    return fs.existsSync(target) && fs.readFileSync(target, "utf8").includes("allowedRoles");
  });
}

// Sections the sidebar hides from students (see components/layout/Sidebar.tsx).
// Keep in sync: a new staff-only section must be listed here and gate itself.
const STAFF_ONLY_SECTIONS = ["admin", "dashboard", "libros", "prestamos"];

describe("role gates on staff-only sections", () => {
  it.each(STAFF_ONLY_SECTIONS)("%s declares allowedRoles", (folder) => {
    expect(declaresRoleGate(folder)).toBe(true);
  });

  it("does not gate the sections every role may open", () => {
    expect(declaresRoleGate("catalogo")).toBe(false);
    expect(declaresRoleGate("mis-prestamos")).toBe(false);
  });

  it("admin is ADMIN only", () => {
    const layout = fs.readFileSync(path.join(appDir, "admin", "layout.tsx"), "utf8");
    expect(layout).toContain('allowedRoles={["ADMIN"]}');
  });
});
