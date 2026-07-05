import { defineConfig } from "vitest/config";

/** Vitest configuration for server-side unit tests. */
export default defineConfig({ test: { environment: "node" } });
