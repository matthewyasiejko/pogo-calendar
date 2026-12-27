import { defineConfig } from "vitest/config";

export default defineConfig({
  root: "web",
  base: "/pogo-calendar/",
  publicDir: "../data",
  test: {
    include: ["src/**/*.test.ts", "../test/**/*.test.ts"],
  },
  build: {
    outDir: "../dist",
    emptyOutDir: true,
  },
});
