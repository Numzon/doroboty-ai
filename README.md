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

The key stays in the Vite Node process (dev and preview) and is never bundled. Without it, recruiters can still write questions manually.

Select Anna or Marek as a candidate, Karolina or Tomasz as an employer, or the instructor. Publish a job, apply, switch person and record the employer decision. Changes survive reload in this browser; settings provide export, import and reset. Screening-question proposals use OpenAI when configured; the description template and scores simulate prepared scenarios. Use example CVs only.

## Build and verify

```sh
npm run build
npm run preview
./scripts/verify
```

The static output is dist/. Browser checks require an already provisioned Playwright Chromium; starting the app never installs it. See [participant guide](docs/PARTICIPANT_GUIDE.md), [architecture](docs/architecture.md), [current features](FEATURES.md) and [case protocol](docs/case/CASE_PROTOCOL.md).

To distribute a baseline participant package, run npm run package:participant -- /absolute/output/directory. This excludes Git history and instructor source material. Never distribute this repository’s history as a stage-safe packet.
