import { defineConfig } from "vitest/config";

export default defineConfig({
  root: "web",
  base: "/pogo-calendar/",
  publicDir: "../data",
  define: {
    "import.meta.env.LOCAL_REFRESH": JSON.stringify(false),
  },
  test: {
    include: ["src/**/*.test.ts", "../test/**/*.test.ts"],
  },
  build: {
    outDir: "../dist",
    emptyOutDir: true,
  },
});
