import path from "path";
import { defineConfig } from "vitest/config";

// Provide required environment variables for server modules loaded during tests.
process.env.DATABASE_URL = process.env.DATABASE_URL ?? "postgresql://localhost:5432/test";
process.env.DIRECT_URL = process.env.DIRECT_URL ?? "postgresql://localhost:5432/test";
process.env.JWT_SECRET = process.env.JWT_SECRET ?? "test-secret-do-not-use-in-production";
process.env.JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN ?? "1h";
process.env.BCRYPT_SALT_ROUNDS = process.env.BCRYPT_SALT_ROUNDS ?? "10";

/** Vitest configuration for server-side unit tests. */
export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "server-only": path.resolve(__dirname, "./src/__mocks__/server-only.ts"),
    },
  },
  test: { environment: "node" },
});
