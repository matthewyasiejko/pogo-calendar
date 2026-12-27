import { defineConfig } from "vite";

export default defineConfig({
  root: "web",
  base: "/pogo-calendar/",
  build: {
    outDir: "../dist",
    emptyOutDir: true,
  },
});
