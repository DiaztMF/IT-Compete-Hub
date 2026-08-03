import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["__tests__/**/*.test.ts"],
    exclude: ["scripts/__fixtures__/**", "node_modules/**", ".next/**"],
  },
});
