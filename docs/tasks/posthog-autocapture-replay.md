# Autocapture and session replay on top of anonymous analytics (SYS-15)

## Intent

The owner wants PostHog to record button clicks without a separate tracking call per button, and to show how people use the app through session recordings. The anonymous, cookieless, EU-only design of PR #3 stays: no cookies or stored identifier, no `identify`, Do Not Track, typed text never sent. Places where people type or see private data stay out of analytics.

## Acceptance criteria

- Autocapture records clicks and submits. It ignores `input`, `textarea`, `select`, `contenteditable`, link `href`s (hash routes carry search queries) and everything inside `ph-no-capture` containers.
- `ph-no-capture` covers workspace person names, the person picker, the profile preview, CVs, application and screening answers, process history, summaries, the employer's candidate list and the query/location filter chips.
- Session replay follows the PostHog project setting. It masks all inputs, blocks `ph-no-capture` containers, strips queries from recorded page/request URLs and link targets, records no network headers or bodies and does not record console logs.
- The recorder ships in the app bundle; `script-src` stays `'self'`. The CSP adds only `https://eu-assets.i.posthog.com` (remote-configuration JSON) to `connect-src` and `blob:` workers.
- Builds without a token load and send nothing; the browser journeys stay free of external requests.
- The privacy page, FEATURES.md, docs/SECURITY.md and docs/RELEASE.md describe the behavior.

## Hosting (Vercel)

- Required: `VITE_PUBLIC_POSTHOG_PROJECT_TOKEN` = the PostHog EU project token, Production only (build-time).
- Not required: CSP lives in `vercel.json`; the Firewall rule covers only `/api/screening-questions`.
- PostHog EU project 384158: autocapture on, session recording on and client IP discarded (already set).

## Test button

`/#/oferty` → **Szukaj**: `$autocapture` with `$el_text` "Szukaj", plus `job_search_submitted`.

## Verification (2026-12-05)

- Production build with the EU token, served by `npm start` with the real CSP, scripted Chromium (bot filter bypassed): no CSP errors. Requests went only to `eu-assets.i.posthog.com/array/…/config`, `eu.i.posthog.com/e/`, `/i/v0/e/` and `/s/`.
- PostHog EU received `$pageview` for `/oferty`, `/auth/sign-in`, `/app`, `/app/profil`, `/app/profil/podglad`, and `$autocapture` for **Szukaj** and **Zapisz profil**. It received nothing for the search input, the typed-query chip, the person picker or the bio textarea. No event contained the typed query, and the session recording was ingested.
- Review pass found that recordings kept the typed query in listing link `href`s (view switch, pagination), and that a project setting could turn on network body capture. Fixed with `maskAttributeFn` (`maskReplayAttribute`, unit-tested) and `recordHeaders`/`recordBody: false`.
- After the fix, the decoded outgoing payloads (events and replay snapshots, which contain page text such as "Praca z AI") contained neither the typed query "Jan Kowalski", the candidate name "Kowalska" nor `query=`.
- `./scripts/verify` (no token in the environment): format, design system, lint, types, unit tests, packet, build and 37 browser journeys.
