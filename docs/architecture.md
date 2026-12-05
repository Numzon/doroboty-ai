# Architecture

One React/TypeScript application is built by Vite into static files. HashRouter renders routes under /#/; route parameters created in the browser require no hosting rewrites. The running app uses Green Editorial tokens (`tokens.css`), system sans and Base UI primitives; new and changed UI follows the [design system](design-system/README.md). There is no server data layer. The single exception is the screening-question proposal endpoint described below.

## Data flow

JSON marketplace/person fixtures → initialState → PrototypeProvider → feature views. Local operations go through transition with shared Zod schemas and explicit role/ownership/transition checks for coherent simulation. All roles still have access to the same browser data; these checks are not security.

Candidate source notes, generated draft and approved application are distinct fields. Submission snapshots CV, candidate name, job title, screening questions with answers, scenario score and summary. Employer stage events are appended, with private-in-the-UI notes. Profile/job edits do not rewrite submitted records.

## Screening-question proposals (OpenAI)

The job editor posts title, description and critical requirements (shared Zod `screeningRequestSchema` in `src/features/prototype/screening.ts`) to same-origin `api/screening-questions`. `server/screening-questions.ts` serves that path as Vite dev and preview middleware and inside the production server, calls the OpenAI Responses API with a strict JSON schema and validates the 2–4 questions against the same shared schema. `OPENAI_API_KEY` (and optional `OPENAI_MODEL`) are server-side variables without the `VITE_` prefix (`.env.local` for Vite, host secrets in production), so they stay in the Node process and never enter the bundle, localStorage or exports. Before calling OpenAI the handler rejects cross-site and non-JSON requests and applies in-memory limits (5 calls per client per hour, 200 per rolling 24 hours for the site; `AI_LIMIT_PER_HOUR`/`AI_LIMIT_PER_DAY`), answering 429 with `Retry-After`. It stores nothing and logs only HTTP statuses and limit hits, without client addresses or request text. A plain static `dist/` host has no endpoint: the editor shows a recoverable error and manual questions still work. The recruiter edits and approves the set, which is saved on the job beside the untouched AI proposal; candidates answer the approved set and no candidate data is sent to the provider.

## Production server

`server/production.ts` is a framework-free `node:http` server bundled by `vite build --ssr` into `dist-server/production.js` and run by `npm start`. It serves `dist/` with a CSP on HTML and other security headers, rejects paths outside `dist/`, exposes `GET /healthz` and mounts the proposal handler. `TRUST_PROXY=1` makes the limits use the hosting proxy's `X-Forwarded-For` entry. Limits are per process, so the site runs as one instance. Release, rollback and incident steps are in [RELEASE.md](RELEASE.md).

On Vercel the same pieces are split: the CDN serves `dist/` with the headers from `vercel.json` (a unit test keeps them equal to the server's constants) and `api/screening-questions.ts` wraps the proposal handler as a Vercel Function, trusting Vercel's `X-Forwarded-For`. Vercel compiles that function to Node ESM file by file without bundling, so relative imports in its chain end in `.js`; `tsc -p tsconfig.vercel.json` (NodeNext, part of `npm run typecheck` and `npm run build`) fails otherwise. Limits there are per function instance.

Storage uses one versioned localStorage key. Import validates schema/version, unique IDs, cross-references and stage history before replacing state. Unreadable/incompatible saves are protected against automatic overwrite; settings can download the original raw save, import a valid file or explicitly reset. Failed/quota-limited persistence leaves the in-memory app usable and offers export. Import/export is capped at 2 MB; no binary CV storage.

## Features

src/features/prototype owns model/storage/state and page compositions. src/features/jobs retains reusable presentation/filter/description logic; src/components/ui owns Base UI controls. Keep changes small.

LocalStorage is origin-specific. Reload preserves state; another browser/device/port starts separately. No cross-tab live synchronization is provided: when another tab writes the save, the store stops persisting and the shell asks whether to load the other tab's data or keep this tab's. Hash links reference records in the receiving browser, not transferred records. An unexpected render error shows a crash screen (`src/features/prototype/error-boundary.tsx`) with reload, save download and data settings.

## Evidence and distribution

The baseline historical CSV and JSON are separate from interactive state. Future evidence must arrive in a separately reviewed package. package:participant copies only explicit allowed files/directories, including the complete docs/design-system guide/kit, and omits docs/source, historical task notes, agent run history and .git. A packet verifier checks the baseline data; packaging also verifies a pristine file/hash manifest. Ordinary checks permit participants to edit code and generate build/test output without invalidating a distribution fingerprint. Instructor repository history is never participant-safe.

## Checks

npm run check and ./scripts/verify run formatting, design-system reference integrity/example checks, lint, types, unit tests (including the production server and AI limits), build and Playwright against the built production server without an OpenAI key. Playwright checks external requests, complete workflows, error/recovery behavior, keyboard controls and mobile layout. No test starts system services. npm run dev only starts Vite.
