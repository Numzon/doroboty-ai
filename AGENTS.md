# Working on DoRoboty.ai Case

This is an AIPH3 teaching prototype, separate from the public production portal.
Read BRIEF.md, docs/case/CASE_PROTOCOL.md, TODO.md and relevant FEATURES.md entries before product work.

## Start and boundaries

- Participant setup: Node.js 24, npm ci, npm run dev (http://127.0.0.1:3001).
- Role selection is a simulation, not security.
- Share plain Zod schemas between forms and domain operations.
- Preserve human editing and approval. Use synthetic data only.
- Keep historical case evidence separate from prototype state. Include only baseline in participant packages; source history and instructor materials must not be distributed.

## Workflow

1. Record intent and acceptance criteria in docs/tasks/ for changes larger than one line.
2. Do not let multiple agents write in one worktree.
3. Implement and run ./scripts/verify before claiming completion; explain actual failures.
4. Perform a separate review pass before merging. Record durable lessons when useful.

## Product behavior register

FEATURES.md describes current behavior, not a roadmap. Update it in the same change/commit for added, changed, removed or simulated flows. Preserve stable IDs, route/role/data boundaries and source/test references. Do not equate source coverage with an executed test or deployment. For changes without behavioral impact, record that the register was reviewed and did not need updating.

## Required design system

**From now on, Green Editorial v1 is the visual source of truth for new and changed DoRoboty.ai UI.** Start with the [design-system index](docs/design-system/README.md), the [agent guide](docs/design-system/green-editorial/design.md) and the relevant [component documentation](docs/design-system/green-editorial/component-documentation.md). Use the repository skill [green-editorial-ui](.agents/skills/green-editorial-ui/SKILL.md) for UI implementation or review.

Open the local [listing example](docs/design-system/green-editorial/examples/index.html) and [offer example](docs/design-system/green-editorial/examples/index.html#oferta/ai-engineer) for visual comparison. Reuse current React feature owners and Base UI controls, adapting the Green Editorial visual roles within the task scope. Preserve the product's data, hash routes, interactions and local persistence. Keep example controllers, fixtures and global CSS outside app runtime imports.

The application screens use Green Editorial. Tokens live in `tokens.css`; shared recipes are in `src/app/green-editorial.css` and listing, offer and company styles are in `src/app/marketplace.css`. The older Poster People kit and host audits are historical references only. Compare changed screens against Green Editorial on desktop and mobile, including long text, missing pay, relevant state transitions and keyboard focus.

## Standards

- Code, comments and authored engineering documentation are English; end-user UI and canonical AIPH source wording are Polish.
- Use npm, Node.js 24 and package-lock.json. No second package manager.
- Features belong in src/features; src/components/ui contains shared Base UI primitives.
- For UI changes follow GUI.md and the Green Editorial reference. Keep the existing Base UI components and render composition API. Use the repository-local skill.
- Use React Router hash routes.
- Never log private free text or introduce secrets into the frontend.

## Validation

- npm run check verifies formatting, lint, types, unit tests, static build and browser journeys. ./scripts/verify runs the same gate.
- npm run dev never installs browser binaries or system tools. Browser tests require a provisioned Playwright Chromium; if missing, report it. Do not install OS dependencies automatically.
- Check mobile/desktop, keyboard access, error states and data recovery.
- Report what actually ran. Local checks do not prove CI, publishing or human approval.
