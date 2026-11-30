# AI screening questions per job

## Intent

Test whether answers to a few role-specific questions give the recruiter context that the CV does not show and help them decide whether to continue. The recruiter enters the role description and critical requirements, AI (OpenAI) proposes 2–4 questions, the recruiter edits and approves the set once per job, every candidate answers the same set beside their CV, and the recruiter reads the CV, questions and answers before deciding.

Questions are not generated per CV. AI neither assesses candidates nor makes a hiring decision. Per-CV generation without recruiter approval was rejected because irrelevant questions would reach candidates directly; per-application approval does not scale. This is a design trade-off, not a research result.

## Acceptance criteria

- The existing job editor (`/#/app/oferty/nowa`, `/#/app/oferty/:id`) gains a "Pytania dla kandydatów" section: critical requirements, a "Zaproponuj pytania z AI" action, editable/removable/addable questions (2–4) and a separate explicit approval. Editing, adding, removing or regenerating questions withdraws approval. A job with questions cannot be published without approval; a job without questions behaves as before.
- Generation runs through a same-origin endpoint served by the Vite dev/preview server, which calls the OpenAI Responses API with structured output. `OPENAI_API_KEY` is read from `.env.local` on the server and never reaches the browser bundle, local state or exports. Only the job title, description and requirements are sent; no candidate data. Without a key or on static hosting the editor explains the failure and questions can still be written manually.
- The AI proposal is stored separately from the approved questions, as with the description brief/proposal.
- The existing application form (`/#/aplikuj/:slug`) shows the approved questions after the general answer; each answer has the same visible minimum length and focus/alert behavior. Draft save/reload preserves answers. Submission snapshots question text with answers, so later job edits do not rewrite submitted records.
- The shared ApplicationRecord shows a "Pytania" tab with the snapshotted questions and answers to the employer and the candidate when answers exist.
- Version-1 saves and imports without the new fields remain valid.
- FEATURES.md, architecture, security and setup docs describe the provider call and its boundary.
- `./scripts/verify` (`npm run check`) passes; a separate review is completed.

## Implementation and verification

- Shared schemas: `src/features/prototype/screening.ts`. Domain: optional `criticalRequirements`, `screeningQuestions` (2–4) and `generatedScreeningQuestions` on jobs; `screeningAnswers` (default `[]`) on drafts and application snapshots; submit requires every approved question to be answered. UI reuses the existing job editor, application form and ApplicationRecord tabs. Endpoint: `server/screening-questions.ts`, registered in `vite.config.ts` for dev and preview.
- Windows checkout (Node 24.14.0, `core.autocrlf=true`): `npm run check` stops at `format:check`, and `design-system:check`/`verify:packet` fail on byte hashes, because every file in the checkout uses CRLF. This predates the change and also affects untouched files. Each gate step was run separately instead: `prettier --check --end-of-line auto .` passed, lint passed, typecheck passed, 31 unit tests passed (4 new: screening answer validation/snapshot, legacy saves, OpenAI request/response handling), build passed, Playwright passed 35/35 Chromium journeys, including the new mocked journey (503 without key → proposal → edit/remove → approval gate → candidate draft/submit → employer Pytania tab, 375 px and 1440 px with no horizontal overflow, no external requests).
- Preview smoke test without a key: `POST /api/screening-questions` → 503 with the Polish `.env.local` guidance; `GET` → 405. `dist/` contains no `OPENAI_API_KEY` or `api.openai.com` strings.
- Not run: a live OpenAI call (no key was available during implementation). Prompt quality and question relevance need the planned recruiter trial.
- Inspected `artifacts/screening-editor-375.png`, `artifacts/screening-application-375.png` and `artifacts/screening-employer-1440.png`.
- Follow-up UI fixes: hint while Przygotuj opis z AI is disabled; icon-only, vertically centered Ink delete button to the right of each question.
- 2026-11-30: the product owner reported a manual check of the flow as OK. That report did not record its scope (for example, whether a live OpenAI call was made). It is not a recruiter trial.

## Review

Self-review of the diff: key confined to the Node process; only job text sent; per-job approval gate and approval withdrawal on edits; snapshot immutability after job edits (unit test); legacy saves load; stale draft answers for removed questions are ignored at submit. An independent review is still required before merging.
