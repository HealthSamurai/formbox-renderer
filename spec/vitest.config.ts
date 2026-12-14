import { defineConfig } from "vitest/config";
import path from "node:path";
import { fileURLToPath } from "node:url";
import linaria from "@wyw-in-js/vite";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [
    linaria({
      include: [
        path.resolve(
          __dirname,
          "../themes/nshuk-theme/lib/components/**/*.{ts,tsx}",
        ),
      ],
      babelOptions: {
        presets: [
          ["@babel/preset-typescript", { allExtensions: true, isTSX: true }],
        ],
      },
      transformLibraries: true,
    }),
  ],
  resolve: {
    alias: {
      "@formbox/fhir": path.resolve(__dirname, "../packages/fhir/lib"),
      "@formbox/strings": path.resolve(__dirname, "../packages/strings/lib"),
      "@formbox/theme": path.resolve(__dirname, "../packages/theme/lib"),
      "@formbox/hs-theme": path.resolve(__dirname, "../themes/hs-theme/lib"),
      "@formbox/nshuk-theme": path.resolve(
        __dirname,
        "../themes/nshuk-theme/lib",
      ),
      "@formbox/renderer": path.resolve(__dirname, "../packages/renderer/lib"),
    },
    dedupe: ["react", "react-dom"],
  },
  test: {
    environment: "jsdom",
    setupFiles: [path.resolve(__dirname, "test/setup.ts")],
    silent: "passed-only",
  },
});
