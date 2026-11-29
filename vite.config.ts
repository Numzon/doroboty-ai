import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";
import { screeningQuestionsPlugin } from "./server/screening-questions";

export default defineConfig(({ mode }) => {
  // Server-only variables: no VITE_ prefix, so they never enter the client bundle.
  const env = loadEnv(mode, process.cwd(), "");
  return {
    plugins: [
      react(),
      tailwindcss(),
      screeningQuestionsPlugin({
        apiKey: env.OPENAI_API_KEY,
        model: env.OPENAI_MODEL || "gpt-6.2-sol",
      }),
    ],
    base: "./",
    resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  };
});
