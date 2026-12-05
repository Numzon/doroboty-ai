import { createReadStream, realpathSync } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import path from "node:path";
import { pipeline } from "node:stream";
import { fileURLToPath } from "node:url";
import { SCREENING_ENDPOINT } from "../src/features/prototype/screening";
import { createAiObservabilityClient } from "./posthog-ai";
import { createPostHogLogs } from "./posthog-logs";
import { DEFAULT_MODEL, readAiLimits, screeningQuestionsHandler } from "./screening-questions";

/**
 * Provider-independent production server: the built static app from dist/ plus the OpenAI
 * screening-question endpoint. Built by `npm run build` into dist-server/ and run by `npm start`.
 */
const CONTENT_TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".csv": "text/csv; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".pdf": "application/pdf",
};
export const SECURITY_HEADERS: Record<string, string> = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "SAMEORIGIN",
  "Referrer-Policy": "no-referrer",
  "Cross-Origin-Opener-Policy": "same-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  // Browsers ignore HSTS on plain-HTTP local runs; behind the host's HTTPS it pins TLS.
  "Strict-Transport-Security": "max-age=15552000",
};
// The app loads only its own files; same-origin frames show the sample CV PDFs.
export const HTML_CSP = [
  "default-src 'self'",
  "script-src 'self' https://*.posthog.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "connect-src 'self' https://*.posthog.com",
  "worker-src 'self' blob:",
  "frame-src 'self'",
  "object-src 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");
// Hashed build assets never change. vercel.json repeats these values; server/production.test.ts keeps them equal.
export const ASSET_CACHE_CONTROL = "public, max-age=31536000, immutable";

function plain(res: ServerResponse, status: number, text: string) {
  res.statusCode = status;
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(text);
}

async function serveStatic(
  root: string,
  pathname: string,
  req: IncomingMessage,
  res: ServerResponse,
) {
  let relative: string;
  try {
    relative = decodeURIComponent(pathname);
  } catch {
    return plain(res, 404, "Nie znaleziono.");
  }
  if (relative.endsWith("/")) relative += "index.html";
  const file = path.resolve(root, `.${relative}`);
  if (!file.startsWith(root + path.sep)) return plain(res, 404, "Nie znaleziono.");
  const info = await stat(file).catch(() => null);
  if (!info?.isFile()) return plain(res, 404, "Nie znaleziono.");
  const type = CONTENT_TYPES[path.extname(file).toLowerCase()] ?? "application/octet-stream";
  res.statusCode = 200;
  res.setHeader("Content-Type", type);
  res.setHeader("Content-Length", info.size);
  // Everything except hashed build assets is revalidated so a release shows at once.
  res.setHeader(
    "Cache-Control",
    relative.startsWith("/assets/") ? ASSET_CACHE_CONTROL : "no-cache",
  );
  if (type.startsWith("text/html")) res.setHeader("Content-Security-Policy", HTML_CSP);
  if (req.method === "HEAD") return void res.end();
  // pipeline closes the file when the client aborts, so cancelled downloads cannot leak descriptors.
  pipeline(createReadStream(file), res, () => {});
}

export function createProductionServer(options: {
  distDir: string;
  env: Record<string, string | undefined>;
  fetch?: typeof fetch;
}) {
  const { env } = options;
  const root = path.resolve(options.distDir);
  const apiKey = env.OPENAI_API_KEY || undefined;
  const posthog = createAiObservabilityClient({
    projectToken: env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN,
    host: env.VITE_PUBLIC_POSTHOG_HOST,
    reportMissing: env.NODE_ENV !== "production",
  });
  const posthogLogs = createPostHogLogs({
    projectToken: env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN,
    host: env.VITE_PUBLIC_POSTHOG_HOST,
    environment: env.NODE_ENV,
    reportMissing: env.NODE_ENV !== "production",
  });
  const ai = screeningQuestionsHandler({
    apiKey,
    model: env.OPENAI_MODEL || DEFAULT_MODEL,
    limits: readAiLimits(env),
    posthog,
    posthogLogs,
    trustProxy: env.TRUST_PROXY === "1",
    fetch: options.fetch,
  });
  const server = createServer(async (req, res) => {
    for (const [name, value] of Object.entries(SECURITY_HEADERS)) res.setHeader(name, value);
    let pathname: string;
    try {
      ({ pathname } = new URL(req.url ?? "/", "http://localhost"));
    } catch {
      // Targets such as `//` are not valid URLs; reject them instead of failing the process.
      return plain(res, 400, "Nieprawidłowe zapytanie.");
    }
    try {
      if (pathname === `/${SCREENING_ENDPOINT}`) return await ai(req, res);
      if (pathname === "/healthz") {
        res.setHeader("Cache-Control", "no-store");
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        return void res.end(JSON.stringify({ status: "ok", ai: apiKey ? "configured" : "off" }));
      }
      if (req.method !== "GET" && req.method !== "HEAD") {
        res.setHeader("Allow", "GET, HEAD");
        return plain(res, 405, "Metoda niedozwolona.");
      }
      await serveStatic(root, pathname, req, res);
    } catch {
      console.error("[server] Unexpected failure while serving a request");
      if (!res.headersSent) plain(res, 500, "Błąd serwera.");
      else res.destroy();
    }
  });
  return {
    server,
    aiConfigured: Boolean(apiKey),
    posthogLogs,
    shutdownAiObservability: () => Promise.resolve(posthog?.shutdown()).then(() => undefined),
    shutdownPostHogLogs: () => Promise.resolve(posthogLogs?.shutdown()).then(() => undefined),
  };
}

function start() {
  const port = Number(process.env.PORT || 3001);
  if (!Number.isInteger(port) || port < 1 || port > 65535)
    throw new Error(`PORT must be a TCP port number, got "${process.env.PORT}"`);
  const host = process.env.HOST || "127.0.0.1";
  const distDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../dist");
  const { server, aiConfigured, posthogLogs, shutdownAiObservability, shutdownPostHogLogs } =
    createProductionServer({
      distDir,
      env: process.env,
    });
  server.listen(port, host, () => {
    console.log(
      `[server] DoRoboty.ai listening on http://${host}:${port} (AI proposals: ${aiConfigured ? "configured" : "off"})`,
    );
    posthogLogs?.info("server_started", { runtime: "standalone" });
  });
  const stop = () =>
    server.close(() => {
      let exited = false;
      const exit = () => {
        if (exited) return;
        exited = true;
        process.exit(0);
      };
      const timeout = setTimeout(exit, 2_000);
      void Promise.all([shutdownAiObservability(), shutdownPostHogLogs()])
        .catch(() => {})
        .finally(() => {
          clearTimeout(timeout);
          exit();
        });
    });
  process.on("SIGTERM", stop);
  process.on("SIGINT", stop);
}

// Compare real paths: Node resolves symlinks in import.meta.url but not in argv[1].
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) start();
