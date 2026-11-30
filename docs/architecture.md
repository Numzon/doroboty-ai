# Architecture

One React/TypeScript application is built by Vite into static files. HashRouter renders routes under /#/; route parameters created in the browser require no hosting rewrites. The running app uses Green Editorial tokens (`tokens.css`), system sans and Base UI primitives; new and changed UI follows the [design system](design-system/README.md). There is no server data layer. The single exception is the screening-question proposal endpoint described below.

## Data flow

JSON marketplace/person fixtures → initialState → PrototypeProvider → feature views. Local operations go through transition with shared Zod schemas and explicit role/ownership/transition checks for coherent simulation. All roles still have access to the same browser data; these checks are not security.

Candidate source notes, generated draft and approved application are distinct fields. Submission snapshots CV, candidate name, job title, screening questions with answers, scenario score and summary. Employer stage events are appended, with private-in-the-UI notes. Profile/job edits do not rewrite submitted records.

## Screening-question proposals (OpenAI)

The job editor posts title, description and critical requirements (shared Zod `screeningRequestSchema` in `src/features/prototype/screening.ts`) to same-origin `api/screening-questions`. `server/screening-questions.ts` registers that path as Vite dev and preview middleware, calls the OpenAI Responses API with a strict JSON schema and validates the 2–4 questions against the same shared schema. `OPENAI_API_KEY` (and optional `OPENAI_MODEL`) are read by `vite.config.ts` from `.env.local` without the `VITE_` prefix, so they stay in the Node process and never enter the bundle, localStorage or exports. The middleware stores nothing and logs only HTTP statuses. A static `dist/` host has no endpoint: the editor shows a recoverable error and manual questions still work. The recruiter edits and approves the set, which is saved on the job beside the untouched AI proposal; candidates answer the approved set and no candidate data is sent to the provider.

Storage uses one versioned localStorage key. Import validates schema/version, unique IDs, cross-references and stage history before replacing state. Unreadable/incompatible saves are protected against automatic overwrite; settings can download the original raw save, import a valid file or explicitly reset. Failed/quota-limited persistence leaves the in-memory app usable and offers export. Import/export is capped at 2 MB; no binary CV storage.

## Features

src/features/prototype owns model/storage/state and page compositions. src/features/jobs retains reusable presentation/filter/description logic; src/components/ui owns Base UI controls. Keep changes small.

LocalStorage is origin-specific. Reload preserves state; another browser/device/port starts separately. No cross-tab live synchronization is provided; close other tabs before editing/importing. Hash links reference records in the receiving browser, not transferred records.

## Evidence and distribution

The baseline historical CSV and JSON are separate from interactive state. Future evidence must arrive in a separately reviewed package. package:participant copies only explicit allowed files/directories, including the complete docs/design-system guide/kit, and omits docs/source, historical task notes, agent run history and .git. A packet verifier checks the baseline data; packaging also verifies a pristine file/hash manifest. Ordinary checks permit participants to edit code and generate build/test output without invalidating a distribution fingerprint. Instructor repository history is never participant-safe.

## Checks

npm run check and ./scripts/verify run formatting, design-system reference integrity/example checks, lint, types, unit tests, build and Playwright against the static preview. Playwright checks external requests, complete workflows, error/recovery behavior, keyboard controls and mobile layout. No test starts system services. npm run dev only starts Vite.
