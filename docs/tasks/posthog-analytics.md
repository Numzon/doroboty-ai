# Anonymous PostHog analytics (SYS-15)

## Intent

The product owner wants usage statistics for the published Vercel deployment. The PostHog wizard opened PR #3 with browser analytics, person identification, server-side AI observability (prompts and completions) and OTLP logs. The owner chose a narrower scope:

- page views, the wizard's named structural events and application errors; no typed text;
- no cookies or stored identifier, no consent banner, a note on the privacy page;
- data in the PostHog EU region.

## Acceptance criteria

- Builds without `VITE_PUBLIC_POSTHOG_PROJECT_TOKEN` (local, tests, participant packages) load and send nothing; the SDK is a lazily loaded chunk.
- With a token, events go only to `https://eu.i.posthog.com`. The CSP adds only that origin to `connect-src`, and `script-src` stays `'self'`.
- Memory persistence and `person_profiles: "never"`; no `identify`. Prototype personas are shared fixtures, so identifying them would merge every visitor into a few fake people.
- No autocapture, session replay, heatmaps, surveys, remote configuration or external scripts.
- One `$pageview` per hash route. URL properties never contain hash-route queries, which hold search text.
- Unhandled errors and render crashes are reported.
- No server-side PostHog. The privacy page promises that the server stores no query text, and buffered serverless capture would be lost anyway.
- The privacy page, FEATURES.md, docs/SECURITY.md, docs/RELEASE.md and `.env.template` describe the behavior.

## Changes to the wizard PR

- Removed `posthog-node`, `@posthog/react`, the OpenTelemetry packages, `server/posthog-ai.ts`, `server/posthog-logs.ts` and the server, Vite and Vercel Function wiring.
- Removed `identify`/`reset`, the `X-PostHog-Distinct-ID` header and the host variable; the EU host is a constant.
- Kept the wizard's event names, which carry only structural properties.
- Added `screening_questions_failed`.
- Added `sanitizeEvent` with unit tests.

## Verification

- `./scripts/verify` must pass. It runs without a token.
- A throwaway browser probe ran against a production build with a fake EU token and intercepted PostHog requests.
- Delivery to the real PostHog EU project is observed after deployment.
