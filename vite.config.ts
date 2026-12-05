import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";
import { createAiObservabilityClient } from "./server/posthog-ai";
import { createPostHogLogs } from "./server/posthog-logs";
import {
  DEFAULT_MODEL,
  readAiLimits,
  screeningQuestionsPlugin,
} from "./server/screening-questions";

export default defineConfig(({ mode, isSsrBuild }) => {
  // Server-only variables: no VITE_ prefix, so they never enter the client bundle.
  const env = loadEnv(mode, process.cwd(), "");
  const posthogLogs = createPostHogLogs({
    projectToken: env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN,
    host: env.VITE_PUBLIC_POSTHOG_HOST,
    environment: mode,
    reportMissing: mode === "development",
  });
  return {
    plugins: [
      react(),
      tailwindcss(),
      screeningQuestionsPlugin({
        apiKey: env.OPENAI_API_KEY,
        model: env.OPENAI_MODEL || DEFAULT_MODEL,
        limits: readAiLimits(env),
        posthog: createAiObservabilityClient({
          projectToken: env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN,
          host: env.VITE_PUBLIC_POSTHOG_HOST,
          reportMissing: mode === "development",
        }),
        posthogLogs,
      }),
    ],
    base: "./",
    resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
    // `vite build --ssr server/production.ts` bundles the production server next to dist/.
    build: isSsrBuild ? { outDir: "dist-server", copyPublicDir: false } : undefined,
  };
});
