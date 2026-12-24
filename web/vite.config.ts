import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  // Relative asset URLs so the built app runs from any folder, a hospital
  // intranet share, or GitHub Pages.
  base: "./",
  plugins: [react()],
  worker: { format: "es" },
  build: { target: "es2022" },
  optimizeDeps: { exclude: ["mupdf"] },
  // Hooks as well as tests: pipeline.test.ts reads, redacts and reads each
  // document again in beforeAll. Two OCR passes over a scan take about 5 s on
  // an idle machine, and more than Vitest's default 10 s on a busy one.
  test: { include: ["tests/**/*.test.ts"], testTimeout: 120_000, hookTimeout: 120_000 },
});
