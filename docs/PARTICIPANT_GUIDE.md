# Participant guide

## Start

Use the prepared baseline package and Node.js 24 with npm.

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:3001. If Node or registry access is blocked by your organization, ask your instructor/IT rather than bypassing the policy.

## Try a complete flow

1. Choose Anna Kowalska and browse offers.
2. Save an offer, edit the profile and submit an approved application. Source notes and the editable proposal are separate.
3. Choose Karolina Wiśniewska for BrightLabs and review its candidates.
4. Record review, invitation, conversation and the next decision.
5. Return to Anna and inspect the application history.

Karolina and Tomasz see their respective companies in the interface; this is role simulation. All data is local and synthetic. CVs are prepared text examples, not real uploads. The job description proposal and scores simulate the scenario.

In Karolina's job editor, **Pytania dla kandydatów** lets AI propose 2–4 questions from the role description and critical requirements; the recruiter edits and approves them once, and every candidate answers the same set beside the CV. AI proposals need an `OPENAI_API_KEY` in `.env.local` (see README); without it you can type the questions yourself. Only job text goes to OpenAI, never candidate data.

## Save, share and recover

Changes survive reload in this browser. Settings can export a JSON file, import a scenario or reset to fixtures. Import/reset asks before replacing state. If a save is incompatible, download the original before resetting. Storage failure is shown explicitly; export before closing the tab. Use one editing tab at a time.

A URL shares the interface, not your local changes. To transfer a scenario, share the exported file and import it in the other browser. Exports include all personas, applications and notes; never enter real personal data.

## Build and share

Run npm run build, then npm start to serve the built app and the AI endpoint on http://127.0.0.1:3001. dist/ alone can go to any static HTTP host, but AI question proposals then show an error and questions are typed manually. To publish with AI (on Vercel), follow docs/RELEASE.md. No provider account is needed for local development. Do not open index.html via file://; ES modules need HTTP. Hash links work without route rewrite configuration.

## Verification

Run ./scripts/verify or npm run check. Browser tests require provisioned Playwright Chromium; a missing test browser does not prevent npm run dev. Do not let an agent install system dependencies automatically.
