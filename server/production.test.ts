import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { request as httpRequest, type IncomingHttpHeaders, type Server } from "node:http";
import { connect, type AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeAll, afterAll, describe, expect, it, vi } from "vitest";
import {
  ASSET_CACHE_CONTROL,
  createProductionServer,
  HTML_CSP,
  SECURITY_HEADERS,
} from "./production";

const job = {
  title: "AI Product Manager",
  description: "Prowadzisz rozwój produktu opartego na modelach językowych z zespołem inżynierów.",
  requirements: "Priorytetyzacja przy niepewnych danych",
};
const questions = [
  "Opisz decyzję produktową, którą podjąłeś przy niepełnych danych.",
  "Jak sprawdziłbyś, czy funkcja oparta na modelu jest gotowa do wdrożenia?",
];

let root: string;
let dist: string;
beforeAll(() => {
  root = mkdtempSync(path.join(tmpdir(), "doroboty-server-"));
  dist = path.join(root, "dist");
  mkdirSync(path.join(dist, "assets"), { recursive: true });
  writeFileSync(path.join(dist, "index.html"), "<!doctype html><title>DoRoboty.ai</title>");
  writeFileSync(path.join(dist, "assets", "app-1234.js"), "console.log(1)");
  writeFileSync(path.join(root, "secret.txt"), "outside dist");
});
afterAll(() => rmSync(root, { recursive: true, force: true }));

let running: Server | undefined;
afterEach(() => running?.close());

async function start(env: Record<string, string>) {
  let openAiCalls = 0;
  const fetch = (async () => {
    openAiCalls += 1;
    return new Response(
      JSON.stringify({
        status: "completed",
        output: [
          {
            type: "message",
            content: [{ type: "output_text", text: JSON.stringify({ questions }) }],
          },
        ],
      }),
    );
  }) as unknown as typeof globalThis.fetch;
  const { server } = createProductionServer({ distDir: dist, env, fetch });
  running = server;
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address() as AddressInfo;
  const send = (
    requestPath: string,
    options: { method?: string; headers?: Record<string, string>; body?: string } = {},
  ) =>
    new Promise<{ status: number; headers: IncomingHttpHeaders; body: string }>(
      (resolve, reject) => {
        const req = httpRequest(
          {
            host: "127.0.0.1",
            port,
            path: requestPath,
            method: options.method ?? "GET",
            headers: options.headers,
          },
          (res) => {
            let body = "";
            res.setEncoding("utf8");
            res.on("data", (chunk) => (body += chunk));
            res.on("end", () => resolve({ status: res.statusCode!, headers: res.headers, body }));
          },
        );
        req.on("error", reject);
        req.end(options.body);
      },
    );
  const propose = (headers: Record<string, string> = {}) =>
    send("/api/screening-questions", {
      method: "POST",
      headers: { "content-type": "application/json", "sec-fetch-site": "same-origin", ...headers },
      body: JSON.stringify(job),
    });
  return { send, propose, port, calls: () => openAiCalls };
}

describe("production server", () => {
  it("serves the built app with security headers and never files outside dist", async () => {
    const { send } = await start({});
    const home = await send("/");
    expect(home.status).toBe(200);
    expect(home.headers["content-security-policy"]).toContain("default-src 'self'");
    expect(home.headers["x-content-type-options"]).toBe("nosniff");
    expect(home.headers["cache-control"]).toBe("no-cache");
    const asset = await send("/assets/app-1234.js");
    expect(asset.headers["cache-control"]).toContain("immutable");
    expect(asset.headers["content-security-policy"]).toBeUndefined();
    for (const escape of ["/../secret.txt", "/..%2Fsecret.txt", "/..%5Csecret.txt", "/%00"])
      expect((await send(escape)).status, escape).toBe(404);
    expect((await send("/", { method: "POST" })).status).toBe(405);
    expect(JSON.parse((await send("/healthz")).body)).toEqual({ status: "ok", ai: "off" });
  });

  it("rejects cross-site and non-JSON proposal requests before calling OpenAI", async () => {
    const { propose, send, calls } = await start({ OPENAI_API_KEY: "test-key" });
    expect((await propose({ "sec-fetch-site": "cross-site" })).status).toBe(403);
    const legacyBrowser = await send("/api/screening-questions", {
      method: "POST",
      headers: { "content-type": "application/json", origin: "https://evil.example" },
      body: JSON.stringify(job),
    });
    expect(legacyBrowser.status).toBe(403);
    expect((await propose({ "content-type": "text/plain" })).status).toBe(415);
    expect(calls()).toBe(0);
    expect((await propose()).status).toBe(200);
  });

  it("logs one status line per proposal request without client addresses or job text", async () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    try {
      const { propose } = await start({ OPENAI_API_KEY: "test-key", TRUST_PROXY: "1" });
      await propose({ "x-forwarded-for": "203.0.113.77" });
      await propose({ "x-forwarded-for": "203.0.113.77", "sec-fetch-site": "cross-site" });
      const lines = log.mock.calls.map((args) => args.join(" "));
      expect(lines).toEqual([
        expect.stringMatching(/^\[screening-questions\] POST 200 \d+ms$/),
        expect.stringMatching(/^\[screening-questions\] POST 403 \d+ms$/),
      ]);
      for (const line of lines) {
        expect(line).not.toContain("203.0.113.77");
        expect(line).not.toContain(job.title);
      }
    } finally {
      log.mockRestore();
    }
  });

  it("limits OpenAI calls per client per hour and per day for the whole site", async () => {
    const { propose, calls } = await start({
      OPENAI_API_KEY: "test-key",
      AI_LIMIT_PER_HOUR: "2",
      AI_LIMIT_PER_DAY: "3",
      TRUST_PROXY: "1",
    });
    const first = { "x-forwarded-for": "203.0.113.9, 198.51.100.1" };
    expect((await propose(first)).status).toBe(200);
    expect((await propose(first)).status).toBe(200);
    const limited = await propose(first);
    expect(limited.status).toBe(429);
    expect(Number(limited.headers["retry-after"])).toBeGreaterThan(3500);
    expect(JSON.parse(limited.body).error).toContain("2 propozycji AI na godzinę");
    expect((await propose({ "x-forwarded-for": "198.51.100.2" })).status).toBe(200);
    const daily = await propose({ "x-forwarded-for": "198.51.100.3" });
    expect(daily.status).toBe(429);
    expect(JSON.parse(daily.body).error).toContain("Dzienny limit");
    expect(calls()).toBe(3);
  });

  it("answers an invalid request target with 400 and keeps serving", async () => {
    const { send, port } = await start({});
    const socket = connect(port, "127.0.0.1");
    socket.end("GET // HTTP/1.1\r\nHost: 127.0.0.1\r\nConnection: close\r\n\r\n");
    let raw = "";
    for await (const chunk of socket) raw += chunk;
    expect(raw).toMatch(/^HTTP\/1\.1 400/);
    expect((await send("/healthz")).status).toBe(200);
  });

  it("refuses to start with an invalid limit instead of running without one", () => {
    expect(() => createProductionServer({ distDir: dist, env: { AI_LIMIT_PER_DAY: "0" } })).toThrow(
      "AI_LIMIT_PER_DAY",
    );
  });
});

describe("Vercel config", () => {
  it("sends the same security and cache headers as the Node server", () => {
    const config = JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url), "utf8")) as {
      headers: { source: string; headers: { key: string; value: string }[] }[];
    };
    const rule = (source: string) =>
      Object.fromEntries(
        config.headers.find((r) => r.source === source)?.headers.map((h) => [h.key, h.value]) ?? [],
      );
    expect(rule("/(.*)")).toEqual(SECURITY_HEADERS);
    for (const html of ["/", "/index.html"])
      expect(rule(html), html).toEqual({ "Content-Security-Policy": HTML_CSP });
    expect(rule("/assets/(.*)")).toEqual({ "Cache-Control": ASSET_CACHE_CONTROL });
  });
});
