import { describe, it, expect, vi, beforeEach, type Mock } from "vitest";

const mocks = vi.hoisted(() => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
  },
}));

vi.mock("@/server/config/prisma", () => ({ prisma: mocks.prisma }));

vi.mock("@/server/utils/hash", () => ({
  hashPassword: vi.fn(),
  comparePassword: vi.fn(),
}));

vi.mock("@/server/utils/jwt", () => ({
  signToken: vi.fn(() => "test-jwt-token"),
}));

import { prisma } from "@/server/config/prisma";
import { comparePassword } from "@/server/utils/hash";
import { signToken } from "@/server/utils/jwt";
import { login } from "@/server/services/auth.service";

const baseUser = {
  id: "user-1",
  email: "estudiante@biblio.edu",
  name: "Estudiante",
  passwordHash: "hashed-password",
  role: "ESTUDIANTE",
  isActive: true,
  createdAt: new Date("2024-01-01T00:00:00.000Z"),
  updatedAt: new Date("2024-01-01T00:00:00.000Z"),
};

describe("auth.service login", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns user and token for valid credentials", async () => {
    (prisma.user.findUnique as Mock).mockResolvedValue(baseUser);
    (comparePassword as Mock).mockResolvedValue(true);

    const result = await login({ email: baseUser.email, password: "correct-password" });

    expect(result.user.email).toBe(baseUser.email);
    expect(result.user.role).toBe("ESTUDIANTE");
    expect(result.token).toBe("test-jwt-token");
    expect(signToken).toHaveBeenCalledWith({
      userId: baseUser.id,
      email: baseUser.email,
      role: "ESTUDIANTE",
    });
  });

  it("throws 401 for incorrect password", async () => {
    (prisma.user.findUnique as Mock).mockResolvedValue(baseUser);
    (comparePassword as Mock).mockResolvedValue(false);

    await expect(login({ email: baseUser.email, password: "wrong-password" })).rejects.toThrow(
      "Invalid credentials",
    );
  });

  it("throws 401 for unknown email", async () => {
    (prisma.user.findUnique as Mock).mockResolvedValue(null);

    await expect(login({ email: "unknown@biblio.edu", password: "any-password" })).rejects.toThrow(
      "Invalid credentials",
    );
  });

  it("throws 403 for inactive user", async () => {
    (prisma.user.findUnique as Mock).mockResolvedValue({ ...baseUser, isActive: false });

    await expect(login({ email: baseUser.email, password: "correct-password" })).rejects.toThrow(
      "Account is inactive",
    );
  });
});
