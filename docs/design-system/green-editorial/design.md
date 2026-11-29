# Green Editorial v1 — agent guide

Use this guide for DoRoboty.ai UI work. The current visual reference is the candidate listing and offer. The [designer documentation](component-documentation.md) records the observed component states, values, screenshots and unresolved decisions. Treat **Confirmed** entries as reference behavior for the demo and retain the app's feature contracts when adapting it.

## Preview and reference imports

Open [examples/index.html](examples/index.html) directly in a browser. Open the [sample offer](examples/index.html#oferta/ai-engineer), or open a card from the listing. The example uses [reference.css](styles/reference.css) through a normal stylesheet link and [reference.js](examples/reference.js) through a deferred classic script. The illustration is embedded in the HTML. No build, dependencies or network are required.

| To review                         | In the example                                                                                             |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| All categories                    | Start on the listing, then select Build, Apply and Lead.                                                   |
| Empty state                       | Search for `zzzz` and select **Wyczyść filtry**.                                                           |
| Long title and hourly pay         | Open [Machine Learning Engineer](examples/index.html#oferta/ml-engineer).                                  |
| Undisclosed pay and demo feedback | Open [AI Content Operations Specialist](examples/index.html#oferta/ai-content-ops) and select **Aplikuj**. |
| Focus and return                  | Open a job with Enter, then use **Wróć do ofert**.                                                         |

The example styles and controllers are standalone reference files. In product React, map their visual roles into the existing tokens and component variants. React owns routing, rendering, state and events. Keep the reference stylesheet, renderer and fictional fixture data outside app imports.

## Page and component rules

- **Site frame.** Dark Ink header and footer on both routes, with a cream DoRoboty wordmark and mint `.ai`. Align them to the content wrapper. Use a mint focus outline on the dark header.
- **Listing entry.** Separate the warm Paper introduction from the header. Use a tight, heavy system-sans headline, one short explanation, a labelled search and one hand-drawn scene. The scene follows search at tablet widths and can be hidden on narrow phones. Keep the first results close to the controls.
- **Listing.** Place white, shadow-free cards on Sage, with a thin border, 8 px radius and about 10 px between cards. Each uses a bold wrapping role link, Sage employer badge, Soft Mint category badge and aligned terms. Place the 40 px arrow disc at the right and center it vertically across the entire card. Centering remains true when terms stack. The title link can stretch across the card only if other interactive controls have independent hit areas and focus.
- **Filtering.** Keep `Wszystkie`, `Build`, `Apply` and `Lead` readable. Selected filter uses Mint, a checkmark and its programmatic selected state. Keep counts synchronized and provide recovery from no matches. Preserve existing query, filter, mode and routing behavior while adapting visuals.
- **Offer summary.** Use a single Mint panel before content. Put employer and category above the title, and group compensation, location, work model, contract and the dark **Aplikuj** action. Preserve complete pay basis and period. Show **Wynagrodzenie niepodane** in the usual spot when missing.
- **Offer body.** On Sage, use separate white cards for **O roli**, **Zakres obowiązków** and **Wymagania** when those sections are present. Keep semantic headings and lists. Stack labels over content on phones. Use product data and the actual application flow.
- **Extensions.** Reuse the frame, palette, type roles and existing primitives for UI outside these two screens. Preserve host workflow states and record new composition decisions explicitly. The reference examples establish no production policy for loading, errors or unsupported data states.

## Integrate into this React app

| Need                                 | Existing owner to adapt                                                                                                                                                                                                                                                                                       |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Global tokens and import order       | [tokens.css](../../../tokens.css), [globals.css](../../../src/app/globals.css). Palette roles are `--gui-paper`, `--gui-ink`, `--gui-sage`, `--gui-mint` and related names, mapped into the shadcn semantic variables.                                                                                        |
| Shared frame and wordmark            | [shell.tsx](../../../src/features/prototype/shell.tsx), [wordmark.tsx](../../../src/features/public/wordmark.tsx), [green-editorial.css](../../../src/app/green-editorial.css). Preserve persona navigation and privacy links.                                                                                |
| Listing and offer routes             | [marketplace.tsx](../../../src/features/prototype/marketplace.tsx) owns `JobsPage`, `JobPage` and `CompanyPage`. Page styles are in [marketplace.css](../../../src/app/marketplace.css).                                                                                                                      |
| Card, filters, salary and offer text | [JobCard](../../../src/features/jobs/job-card.tsx), [JobFiltersForm](../../../src/features/jobs/job-filters.tsx), [SalaryFact](../../../src/features/jobs/salary-fact.tsx), [JobDescription](../../../src/features/jobs/job-description.tsx). Keep their existing data contracts.                             |
| Controls and interaction primitives  | [Button](../../../src/components/ui/button.tsx), [Badge](../../../src/components/ui/badge.tsx) (including `employer` and `category` variants), [Input](../../../src/components/ui/input.tsx), [BackLink](../../../src/components/back-link.tsx). Reuse Base UI `render` composition and accessible semantics. |

The host maps Green Editorial through its own tokens; the Poster People kit remains only as an archived reference. Update affected selectors and variants together and inspect shared consumers before changing a global token. Preserve React Router hash URLs, Zod schemas, personas, localStorage, saved jobs and real application and employer behavior. The standalone example's `#oferta/…` URL and demo application feedback belong to the reference only.

### Reference anatomy

| Standalone selector            | Structure to reproduce with host components                                          |
| ------------------------------ | ------------------------------------------------------------------------------------ |
| `.site-header`, `.site-footer` | Full-width bar → centered `.wrap` → `.brand` and secondary label.                    |
| `.filters`, `.filter`          | Labelled control group → native buttons → visible selected check and `aria-pressed`. |
| `.job-list`, `.job-row`        | List → card → role link and badges, pay and terms, decorative arrow.                 |
| `.job-badge`                   | Static text with employer or category appearance.                                    |
| `.summary`, `.summary-terms`   | Identity plus h1 → compensation → labelled facts → action and feedback.              |
| `.description-section`         | Named section → heading plus paragraph or list.                                      |

## Verify a UI change

- Open the examples and compare the affected React routes at desktop and about 390 CSS px. Check 320 px reflow, long Polish titles and employer names, missing pay, several locations and visible role hierarchy.
- Exercise keyboard navigation and focus, category and text filters, result counts, empty/reset, opening an offer and returning. If multiple actions share a card, test each hit region and focus stop. Verify the actual application path when touched.
- Follow [AGENTS.md](../../../AGENTS.md) and the repo validation gate. Update [FEATURES.md](../../../FEATURES.md) for actual behavior changes. Historical kit checks do not verify visual adoption.
