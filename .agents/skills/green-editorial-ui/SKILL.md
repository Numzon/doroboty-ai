---
name: green-editorial-ui
description: Build and extend DoRoboty.ai screens in the green editorial style, with dark site framing, warm paper, hand-drawn people, white listing cards on sage and mint offer summaries. Use for DoRoboty.ai UI implementation or when this direction is requested for a related listing product.
---

# Green editorial UI

Use an illustrated introduction to explain a choice, aligned cards to compare offers and a mint summary to bring the facts needed for an application decision together.

## Start from the screen's job

1. Inspect the target route, existing components, tokens, assets and data. Reuse product controls and preserve navigation and behavior. Map the palette to existing semantic tokens or scope it to the requested screens.
2. Use `docs/design-system/green-editorial/design.md` as the agent guide. Open the listing and offer in `docs/design-system/green-editorial/examples/index.html` and consult `docs/design-system/green-editorial/component-documentation.md` for exact anatomy, sizes and states. These paths are relative to the repository root.
3. Choose the pattern that fits the user's task. Identify the primary action and the facts or input someone needs to take it.

## Visual system

| Role           | Value     | Use                                                                          |
| -------------- | --------- | ---------------------------------------------------------------------------- |
| Paper          | `#F8F7F0` | Intro and illustration ground, light wordmark, employer badge on mint        |
| White          | `#FFFFFF` | Listing and description cards, form controls, primary action text            |
| Ink            | `#17211B` | Primary text, illustration contours, header, footer and primary actions      |
| Sage           | `#F1F4EE` | Listing and offer page backgrounds, listing employer badge and arrow disc    |
| Secondary text | `#55635A` | Metadata and supporting labels                                               |
| Divider        | `#D1D8CF` | Card borders, light rules and secondary text on dark bars                    |
| Mint           | `#95EF9F` | Selected filter, offer summary, interactive arrow accent and wordmark accent |
| Soft Mint      | `#DCF7DF` | Static category badge                                                        |
| Focus          | `#185D39` | Focus outline on light backgrounds, links and category badge text            |
| Control border | `#788479` | Search input and unselected filter borders                                   |
| Summary rule   | `#50975C` | Local rules and badge borders on the mint summary                            |

- Use system sans. Give display headlines tight tracking and weight 800. Set listing titles to about 22 CSS px at desktop and 19 CSS px on narrow screens, with weight 800. Keep metadata smaller and use tabular numerals for pay.
- Use 1 px borders and 8 px rounding on cards, controls and the offer summary. Use 6 px rounding on badges. Keep cards shadow-free. Use the darker Control border where the control needs a visible boundary. Use white text on dark primary actions.
- Align content in one centered wrapper, about 1184 CSS px maximum including gutters. Keep one primary action per task and reserve saturated mint for emphasis.

## Screen patterns

### Shared header and footer

Use full-width Ink bars on both the listing and the offer. Align both to the page wrapper. Use a cream DoRoboty wordmark with mint **.ai**, and a light secondary label where needed. Use a mint keyboard outline on the dark header. Keep the introduction on Paper so it starts clearly below the dark bar.

### Entry and category browsing

Use a shallow Paper section with one headline, a short explanation, a search field with a visible label and one dark **Szukaj** button. Place one wide character scene alongside the introduction on desktop. Stack it after the search at tablet widths and omit it on narrow phones if needed to keep results close. The reference stacks at 760 CSS px and hides the art at 480 CSS px.

Use a compact filter strip above the results. For DoRoboty.ai use **Wszystkie**, **Build**, **Apply** and **Lead**. Build creates AI solutions and integrations. Apply uses AI to improve work and processes. Lead sets priorities and coordinates AI initiatives. Give the active filter a Mint fill, a visible check and a programmatic selected state such as `aria-pressed`. Update the result count with the filters and search. For no matches, use one white recovery card with an explanation and **Wyczyść filtry**.

### Listing and search results

Use one white card per offer on a full-width Sage background. Give cards a thin Divider border, about 10 px of separation and a flat surface. On wide screens, put the role title and badges in the first column. Align compensation in the next column, above location, work model and contract. On narrow screens, stack the terms below the title and badges with a thin internal divider. Let long titles and terms wrap.

Pair a Sage employer badge with a Soft Mint **Build**, **Apply** or **Lead** badge under the title. Both are static labels. Use the title as the card's one link to the offer. At the right edge, use a 40 px circular arrow centered vertically across the entire card at every width, including both rows on mobile. Treat the arrow as decorative in markup and let the card link cover its area. On hover or keyboard focus, use a green card border and Mint arrow fill.

Keep the compensation basis with the amount, including gross or net, period and VAT where relevant. For missing pay in Polish use **Wynagrodzenie niepodane** in the same place. Keep the employer badge as text so the card works without a logo.

### Offer detail

Use the same dark header and footer and full-width Sage background as the listing. Put **Wróć do ofert** above a single Mint panel. Inside the panel, place employer and category badges above the large role title. Use Paper for the employer badge on Mint. Group compensation and its basis with labelled location, work model, contract and one full-width dark **Aplikuj** action. On desktop put this group beside the title. On mobile stack it below the title with a subtle Summary rule. Match the action's semantics to the actual application flow.

Below the summary, use separate white cards for **O roli**, **Zakres obowiązków** and **Wymagania**. Give each the same thin border and radius, with about 12 px gaps. Use a heading and a readable paragraph or list. Put headings beside the content on desktop and above it on mobile. The summary comes first in visual and reading order.

### Other candidate screens

For saved jobs, reuse the listing cards and aligned terms. For forms, carry through the shared site frame, Sage page background, white form surfaces, control geometry and one dark primary action. Use illustration when it helps explain an unfamiliar step, with the first useful action visible ahead of the image on mobile.

## Illustration

Use original figures with loose near-black contours, recognisable gestures, flat mint accents and warm-paper negative space. Show concrete work through a pose and a prop. Build can assemble modules, Apply can rearrange a workflow, and Lead can facilitate a planning decision. Use one scene per entry and keep listing cards focused on offer facts. Mark decorative artwork as such and keep every category name and action understandable without the image.

## Verify the rendered screens

- Inspect desktop and a narrow viewport around 390 CSS px. Check that the dark bars frame both views and white cards stand out on Sage. Verify aligned pay on desktop, a vertically centered arrow on both layouts, title and terms wrapping and the summary before the description on mobile.
- Check visible focus on both light and dark surfaces. When in scope, exercise filter selection, count, empty state, reset and opening an offer. For in-page routing, move focus to the offer title and restore it to the originating card on return. Preserve the list's active filters.
- Stress the layout with a long Polish role title, long employer name, several locations and missing pay. Use supplied data or visibly label fictional fixtures.

Example invocation: “Use `green-editorial-ui` to build the DoRoboty.ai results and offer detail. Include a long title and a missing-pay example when using fixture data.”
