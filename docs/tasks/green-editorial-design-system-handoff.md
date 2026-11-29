# Green Editorial design system handoff

Slug: `green-editorial-design-system-handoff`  
Created: 2026-11-29

## Goal

Make Green Editorial the repository's design authority and make the listing and offer materials usable from a standalone checkout.

## Context

The React application currently uses a Poster People adaptation. This change installs a new reference for future UI tasks. It does not migrate application routes or change product behavior. FEATURES.md was reviewed and remains the behavior register for the current app.

## Plan

- Import the designer documentation and its evidence.
- Reuse the visual prototype as executable listing and offer examples with local style and script files.
- Update repository entry points and install the repository-local skill.
- Verify the imported examples, links and preserved kit.

## Acceptance criteria

- AGENTS.md, CLAUDE.md, GUI.md, README.md and the design-system index direct agents to Green Editorial.
- A new agent can find component anatomy, screenshots, a runnable example and the corresponding React code owners without the vault.
- Listing and offer examples render offline and demonstrate named states at desktop and mobile widths.
- Preserve the existing application implementation and Poster People package.

## Files and areas

- `docs/design-system/green-editorial/` contains the active reference.
- `.agents/skills/green-editorial-ui/SKILL.md` provides repository-local guidance.
- `AGENTS.md` establishes the design authority. Legacy visual integration docs remain available with historical context.

## Risks and handoff

Do not interpret the reference installation as migration of the running React UI. Apply the visual system when an actual UI task changes the affected routes. Use application data and existing component behavior rather than importing the example fixtures.

## Verification

The imported example loaded its local CSS and JavaScript in Chromium at 1440 and 390 CSS px. Listing and offer rendered without horizontal overflow. Checked filter selection, empty/reset, offer focus and return, missing pay and demo application feedback. The repository-local skill passed the skill validator. All changed text files passed the repository Prettier configuration using the pinned formatter in staging. The full repository gate could not start from the checkout because its dependencies were absent. The independent Poster People manifest check differed on existing CRLF line endings. No application source or archived kit files were changed.
