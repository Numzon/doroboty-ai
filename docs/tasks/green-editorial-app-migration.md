# Green Editorial application migration

Slug: `green-editorial-app-migration`  
Created: 2026-11-29

## Goal

Replace the Poster People styling of the running React app with Green Editorial v1 on every screen, keeping product behavior, routes and data contracts.

## Acceptance criteria

- Palette, type, radii and focus roles come from Green Editorial through `tokens.css`; no pink accent, serif headings, 24 px cards or ink-offset outlines remain.
- Public header/footer are full-width Ink bars with the cream wordmark and mint `.ai`; the workspace uses an Ink sidebar and mobile bar.
- Listing: Paper introduction with the extracted illustration, labelled search, Wszystkie / Build / Apply / Lead filter buttons, count, white cards on Sage with one title link and a decorative arrow, recovery card.
- Offer: back link, one Mint summary, then white section cards; summary precedes the description on mobile. Missing pay reads `Wynagrodzenie niepodane`.
- Candidate/employer workspace, application, record and settings screens use the same cards, controls and tokens.
- Existing filters, facets, map view, pagination, saved jobs, hash deep links and persistence behave as before.

## Changes

- `tokens.css`, `src/app/green-editorial.css` (replaces `poster-people.css`), `marketplace.css` (replaces the three `marketplace-*.css` files), `workspace.css`, `records.css`, `application.css`, `interactions.css`.
- Components: `Button`, `Badge` (new `employer` / `category` variants), `Input`, `Textarea`, `Checkbox`, `Separator`, `Wordmark` (replaces `BrandMark`), `JobCard`, `SalaryFact`, `JobFiltersForm`, `JobDescriptionSections`, `ResponsivePanel`, `JobsPage`, `JobPage`, `CompanyPage`, home and shell.
- Removed unused runtime assets: Timeless and Geist Serif font wiring, the Poster People illustration import. The Green Editorial illustration is copied to `src/assets/hero-people.webp`; the archived kit under `docs/design-system/agent-kit` is untouched.
- Browser tests that asserted Poster People geometry were rewritten for the new roles.

## Decisions

- Listing keeps the facet column and the list/map switch from the previous product; the reference has neither. They use Green Editorial controls.
- The listing card keeps its save control (candidates only) as a separate focus stop above the stretched title link, as the guide requires for extra controls.
- Listing card terms show location, work model and contract. Seniority and function remain available in facets and on the offer.
- Offer description cards are derived from the description's headings; text before the first heading becomes `O roli`. The section links `O roli` / `O firmie` remain for hash deep links.
- Listing card layout stacks by container width (640 px) so it stays correct beside the facet column.

## Verification

See the final report of the change for the commands that were run.
