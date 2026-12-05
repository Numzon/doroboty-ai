# Production-readiness fixes (package A–H)

## Intent

The owner (Daniel) wants to publish the prototype on a public server where the OpenAI screening-question proposals (EMP-11) keep working. The production-readiness audit (`docs/production-readiness.html`, audit 5b9a37b5) found blockers. Daniel approved the full repair package A–H on 2026-12-03, with the proposed AI limits and without a support contact for now. Hosting provider is still undecided; nothing is deployed by this task.

## Acceptance criteria

- **A — production server.** A provider-independent Node.js server serves the built `dist/` and the AI endpoint without Vite dev/preview. It sends security headers (CSP on HTML, nosniff, frame and referrer policies), exposes `GET /healthz`, rejects path traversal, binds `127.0.0.1:3001` by default and reads `HOST`, `PORT`, `OPENAI_API_KEY`, `OPENAI_MODEL`, `AI_LIMIT_PER_HOUR`, `AI_LIMIT_PER_DAY` and `TRUST_PROXY` from the environment. `npm run build` also builds the server and `npm start` runs it. Browser journeys run against this server without an OpenAI key.
- **B — endpoint abuse limits.** The endpoint (dev, preview and production) accepts only JSON POSTs from the same site, allows 5 OpenAI calls per client per hour and 200 per rolling 24 hours in total (configurable, invalid values stop startup), answers 429 with `Retry-After` and a Polish message, and logs limit hits without client addresses or request text.
- **C — privacy.** The privacy page and the editor hint state that only the job title, description/brief and critical requirements go to OpenAI through this site's server, never candidate data, and ask users not to enter personal data.
- **D — crash screen.** An unexpected render error shows a Polish recovery screen (reload, download the saved data, open data settings) instead of a blank page.
- **E — multiple tabs.** When another tab changes the saved scenario, this tab stops saving and asks whether to load the other tab's data or keep its own; reset and import still replace the data explicitly.
- **F — operations docs.** `docs/RELEASE.md` describes the release procedure, host configuration, post-release smoke checks with a rollback condition, rollback and an incident runbook (including disabling AI).
- **G — line endings.** `.gitattributes` keeps LF checkouts so `npm run check` behaves the same on Windows.
- **H — development dependencies.** `npm audit fix` without `--force` for development-only advisories; production audit stays clean.
- FEATURES.md, README, architecture, security and participant docs describe the changed behavior. `./scripts/verify` passes; a separate review pass is recorded below.

## Verification

All on Windows, Node 24.14.0, npm 11.9.0, 2026-12-03:

- After adding `.gitattributes` and re-checking out tracked files (working tree was clean), `format:check`, `design-system:check` and `verify:packet` pass; before, they failed only because of CRLF checkouts.
- `npm audit fix` (no `--force`) changed only `package-lock.json` within existing ranges; `npm audit` and `npm audit --omit=dev` both report 0 vulnerabilities.
- Final `./scripts/verify` passed: formatting, design-system checks, lint, types, 38 unit tests (including production server headers/traversal/405/healthz, cross-site/non-JSON rejection, hourly/daily limits with `Retry-After`, invalid limits, invalid request target), packet verification, client and server build, and 37 Chromium journeys against the production server without a key (including the new crash-screen and two-tab journeys).
- Manual smoke of `npm start` with the local `.env`: `/healthz` reported `ai: configured`; HTML had the CSP and security headers; cross-site POST → 403, `text/plain` → 415, invalid body → 400 (no OpenAI call), `/..%2Fpackage.json` → 404. No live OpenAI call was made.
- Started `dist-server/production.js` through a directory junction: it listened and answered `/healthz`; a raw `GET //` returned 400 and the server kept serving.
- Visual check in headless Chromium: two-tab notice at 390 px, crash screen at 1280 px and 375 px; no CSP console violations on the listing.

Not verified: any hosting provider, HTTPS, real `X-Forwarded-For` behavior behind a proxy, live OpenAI calls through the new server, and the GitHub CI run.

## Review

A separate reviewer pass over the diff found four issues, all fixed and re-verified above:

1. An invalid request target such as `GET //` threw outside the request `try` and crashed the process (unhandled rejection). It now returns 400; regression test added.
2. Aborted static downloads kept the file descriptor open (`pipe`). Static files now use `stream.pipeline`.
3. Main-module detection compared an unresolved `argv[1]` with the symlink-resolved module URL, so the server exited silently when started through a symlink or junction. It now compares real paths.
4. FEATURES.md SYS-02 still described the endpoint as Vite-only. Updated.

The reviewer reported no findings for the rate limiter, same-site checks, proxy address handling, check order, logs, path traversal, CSP versus the PDF preview, HEAD/405, the build/start scripts, the cross-tab conflict logic, the crash screen or the remaining docs.

## Follow-up: Vercel as the host (2026-12-03)

Daniel chose Vercel (he has released and rolled back there many times), confirmed a live AI proposal through `npm start` works, and decided no legal consultation is needed for the prototype.

Acceptance criteria:

- `vercel.json` builds with `npm ci` / `npm run build`, serves `dist/` and sends the same security and cache headers as `server/production.ts`; a unit test fails when they drift.
- `api/screening-questions.ts` exposes EMP-11 as a Vercel Function using the shared handler, trusting Vercel's `X-Forwarded-For` (Vercel overwrites it).
- Vercel compiles functions file by file to Node ESM without bundling, and a first local `vercel build` produced `import "../server/screening-questions"` that fails with `ERR_MODULE_NOT_FOUND`. Relative imports in the function chain now end in `.js`, and `tsc -p tsconfig.vercel.json` (NodeNext; in `typecheck` and `build`) rejects extensionless ones.
- `docs/RELEASE.md` describes the Vercel release, Production-only key, per-instance limits plus the Firewall rule and OpenAI spending limit as hard ceilings, smoke check, Instant Rollback (including re-promoting after a rollback) and the incident runbook.

Verification (Windows, Node 24.14.0):

- A probe file with an extensionless import made `tsc -p tsconfig.vercel.json` fail with TS2835; removed afterwards.
- `npx vercel@latest build` with a throwaway local project file completed; the function output imports `../server/screening-questions.js` and `../src/features/prototype/screening.js`, and the static routes carry the expected headers. The real key does not appear in `.vercel/output`.
- The compiled function, served by a throwaway Node harness with OpenAI `fetch` stubbed: cross-site 403, `text/plain` 415, two 200s then 429 with `Retry-After: 3600` for one visitor (limit 2), 200 for another visitor, 3 stubbed OpenAI calls; without a key 503.

Not verified: a real Vercel deployment, the Firewall rule, Vercel's runtime (Node 26.x is selected by the `engines` range; the local gate runs Node 24) and a live OpenAI call through the Vercel Function.

## Follow-up: first Vercel deployment (2026-12-05)

Daniel deployed commit `67e4512` to the Vercel project `atingo/doroboty-ai` (https://doroboty-ai-pi.vercel.app), added the environment variables and the Firewall rule, and tested Instant Rollback. Vercel Logs looked empty because the handler logged only limit hits and unexpected failures, and production still pointed at the rolled-back deployment.

- Through the Vercel MCP connection (`.mcp.json`): promoted the newest deployment to resume automatic production releases, and restricted `OPENAI_API_KEY` to the Production environment.
- The endpoint now logs one line per request with method, status and duration, never client addresses or request text, so a smoke check can see AI working in the hosting logs. A production-server test checks the lines and that the address and job title stay out of them.
- The Vercel Firewall answers its 429 with its own JSON body (`{"error":{"code":"429",…}}`), which the editor treated as "not available in this version of the prototype". The editor now maps responses without the endpoint's message by status: 429 → limit message, 404 → unavailable, others → retry, network failure → connection message. The mocked AI journey covers the Firewall-shaped 429.
