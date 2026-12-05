import { createAiObservabilityClient } from "../server/posthog-ai.js";
import { createPostHogLogs } from "../server/posthog-logs.js";
import {
  DEFAULT_MODEL,
  readAiLimits,
  screeningQuestionsHandler,
} from "../server/screening-questions.js";

/**
 * Vercel Function for EMP-11 (POST /api/screening-questions). On Vercel the CDN serves dist/ with the
 * headers from vercel.json; this function replaces only the endpoint part of server/production.ts.
 * Vercel overwrites X-Forwarded-For with the visitor address, so the proxy headers are trusted.
 * Limits stay in the memory of each function instance (see docs/RELEASE.md).
 * Vercel compiles each file to Node ESM without bundling, so relative imports in this chain need
 * `.js`; `tsc -p tsconfig.vercel.json` (in `npm run typecheck`) enforces it.
 */
export default screeningQuestionsHandler({
  apiKey: process.env.OPENAI_API_KEY || undefined,
  model: process.env.OPENAI_MODEL || DEFAULT_MODEL,
  limits: readAiLimits(process.env),
  posthog: createAiObservabilityClient({
    projectToken: process.env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN,
    host: process.env.VITE_PUBLIC_POSTHOG_HOST,
  }),
  posthogLogs: createPostHogLogs({
    projectToken: process.env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN,
    host: process.env.VITE_PUBLIC_POSTHOG_HOST,
    environment: process.env.NODE_ENV,
  }),
  trustProxy: true,
});
