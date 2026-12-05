import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";
import {
  DEFAULT_MODEL,
  readAiLimits,
  screeningQuestionsPlugin,
} from "./server/screening-questions";

export default defineConfig(({ mode, isSsrBuild }) => {
  // Server-only variables: no VITE_ prefix, so they never enter the client bundle.
  const env = loadEnv(mode, process.cwd(), "");
  return {
    plugins: [
      react(),
      tailwindcss(),
      screeningQuestionsPlugin({
        apiKey: env.OPENAI_API_KEY,
        model: env.OPENAI_MODEL || DEFAULT_MODEL,
        limits: readAiLimits(env),
      }),
    ],
    base: "./",
    resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
    // `vite build --ssr server/production.ts` bundles the production server next to dist/.
    build: isSsrBuild ? { outDir: "dist-server", copyPublicDir: false } : undefined,
  };
});
