# DoRoboty.ai — AIPH3 prototype

A frontend-only job marketplace for participants to extend and test. Built with React, TypeScript and Vite, using Base UI components. The required visual direction for new and changed screens is Green Editorial v1.

## Design system for UI work

Start with the [Green Editorial design-system index](docs/design-system/README.md), [agent guide](docs/design-system/green-editorial/design.md) and [component documentation](docs/design-system/green-editorial/component-documentation.md). Open the [listing](docs/design-system/green-editorial/examples/index.html) and [offer](docs/design-system/green-editorial/examples/index.html#oferta/ai-engineer) directly in a browser to review the reference.

Adapt the visual roles into the existing React/Base UI components and host tokens. The running app uses Green Editorial across public, candidate and employer screens. The existing design-system npm commands still serve and verify the archived Poster People kit; they do not check Green Editorial.

## Run

Requirements: **Node.js 24 and npm**.

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:3001. No account, database or additional service is required. Package installation requires access to the npm registry.

Optional: to let AI propose screening questions in the job editor, copy [.env.template](.env.template) to a git-ignored `.env.local`, set `OPENAI_API_KEY` and restart `npm run dev`:

```sh
cp .env.template .env.local
```

The key stays in the server process (Vite dev/preview, `npm start` or the Vercel Function) and is never bundled. Proposals are limited to 5 per person per hour and 200 per day for the site (`AI_LIMIT_PER_HOUR`, `AI_LIMIT_PER_DAY`). Without a key, recruiters can still write questions manually.

Select Anna or Marek as a candidate, Karolina or Tomasz as an employer, or the instructor. Publish a job, apply, switch person and record the employer decision. Changes survive reload in this browser; settings provide export, import and reset. Screening-question proposals use OpenAI when configured; the description template and scores simulate prepared scenarios. Use example CVs only.

## Build and verify

```sh
npm run build
npm start
./scripts/verify
```

`npm run build` writes the static app to dist/ and the production server to dist-server/; `npm start` serves both on http://127.0.0.1:3001 and reads `.env`/`.env.local` when present. `npm run preview` still previews the static build through Vite. Browser checks run against the production server and require an already provisioned Playwright Chromium; starting the app never installs it. The public site is meant for Vercel (`vercel.json`, `api/screening-questions.ts`); to publish, follow the [release, rollback and incident runbook](docs/RELEASE.md). See [participant guide](docs/PARTICIPANT_GUIDE.md), [architecture](docs/architecture.md), [current features](FEATURES.md) and [case protocol](docs/case/CASE_PROTOCOL.md).

To distribute a baseline participant package, run npm run package:participant -- /absolute/output/directory. This excludes Git history and instructor source material. Never distribute this repository’s history as a stage-safe packet.
