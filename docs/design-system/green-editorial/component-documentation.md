# DoRoboty.ai — design system component documentation

**v1 · For design review · 29 November 2026**

This reference covers the candidate job board and individual offer. The current prototype uses a cream introduction, a shared dark header and footer, sage page surfaces and white cards. Mint signals selection and brings the offer terms together in one panel. The prototype content and employers are fictional. UI examples retain their Polish labels.

## Scope and evidence

Two screen types, seven visual captures and twelve component families are covered. The captures use a light content theme with dark header and footer. Viewport widths below are configured CSS widths. Full-page captures can be narrower than the viewport when the browser excludes the scrollbar.

| ID                                  | Screen and state                                              | Viewport |
| ----------------------------------- | ------------------------------------------------------------- | -------- |
| [L1](evidence/listing-desktop.jpg)  | Listing, all six demo offers, full page                       | 1440 px  |
| [L2](evidence/listing-mobile.jpg)   | Listing, initial mobile viewport                              | 390 px   |
| [L3](evidence/listing-filtered.jpg) | Listing, Build selected, two results                          | 390 px   |
| [L4](evidence/listing-empty.jpg)    | Listing, Build and a query with zero matches, recovery action | 390 px   |
| [O1](evidence/offer-desktop.jpg)    | Offer, monthly B2B pay, full page                             | 1440 px  |
| [O2](evidence/offer-mobile.jpg)     | Same offer, summary followed by description cards, full page  | 390 px   |
| [O3](evidence/offer-no-pay.jpg)     | Offer without disclosed pay, application demo message         | 390 px   |

**Confirmed** means visible in the linked captures or specified in the [current HTML prototype](examples/index.html), abbreviated **P**. Exact CSS, properties and event behavior come from P. Screenshot observations describe layout without estimating exact CSS values from bitmap pixels. **Recommendation** is a proposed design choice. **To confirm** identifies an open decision. **Implementation test** identifies behavior still to check in a production implementation. The family names are working design labels. Properties describe available content and configuration in the prototype.

![Desktop candidate listing with illustration, category filters and six white offer cards](evidence/listing-desktop.jpg)

![Desktop offer with a mint summary and three white description cards](evidence/offer-desktop.jpg)

## Component index

| Family                                                                   | Use                                                     | Evidence       |
| ------------------------------------------------------------------------ | ------------------------------------------------------- | -------------- |
| [1. Site frame](#1-site-frame)                                           | Brand, page boundaries and skip navigation              | L1, L2, O1, O2 |
| [2. Listing introduction](#2-listing-introduction)                       | Introduce browsing and place search next to the artwork | L1, L2         |
| [3. Search field](#3-search-field)                                       | Find roles by text                                      | L1, L2, L4     |
| [4. Action button](#4-action-button)                                     | Submit a search, clear filters or start applying        | L1, L4, O1, O3 |
| [5. Category filter](#5-category-filter)                                 | Choose a single scope for results                       | L1–L4          |
| [6. Results heading and empty state](#6-results-heading-and-empty-state) | Communicate the result count and offer recovery         | L1–L4          |
| [7. Listing card](#7-listing-card)                                       | Compare offers and open one                             | L1–L3          |
| [8. Offer badge](#8-offer-badge)                                         | Identify the employer or category                       | L1–L3, O1–O3   |
| [9. Compensation and work terms](#9-compensation-and-work-terms)         | Make comparable facts easy to read                      | L1, L2, O1–O3  |
| [10. Back link](#10-back-link)                                           | Return from the offer to the results                    | O1–O3          |
| [11. Offer summary](#11-offer-summary)                                   | Bring the role, terms and application action together   | O1–O3          |
| [12. Offer description card](#12-offer-description-card)                 | Present one section of the offer                        | O1, O2         |

## Foundations

The following names are CSS variables present in P. Pixel units are CSS pixels. Values computed from rem examples assume a 16 px root. Reset and font settings use `system-ui, sans-serif`. The exact rendered typeface varies by platform.

| Token               | Value                    | Observed role                                                                |
| ------------------- | ------------------------ | ---------------------------------------------------------------------------- |
| `--ink`             | `#17211B`                | Body type, dark header and footer, primary buttons                           |
| `--paper`           | `#F8F7F0`                | Introduction, light wordmark, employer badge in mint summary and light hover |
| `--white`           | `#FFFFFF`                | Listing and description cards, search field, primary button text             |
| `--results-ground`  | `#F1F4EE`                | Listing and offer page surfaces, employer badge on cards, default arrow disc |
| `--secondary`       | `#55635A`                | Secondary text and placeholder                                               |
| `--divider`         | `#D1D8CF`                | Card borders, separators and labels on dark bars                             |
| `--mint`            | `#95EF9F`                | Selected filter, offer summary, active arrow disc and dark-bar accent        |
| `--mint-soft`       | `#DCF7DF`                | Category badge                                                               |
| `--focus`           | `#185D39`                | Focus outline on light surfaces, green links and category text               |
| `--control-border`  | `#788479`                | Search field and unselected filter border                                    |
| `--radius`          | `8px`                    | Cards, main controls and summary                                             |
| `--gutter`          | `clamp(20px, 5vw, 48px)` | Horizontal padding of the centered wrapper                                   |
| `--summary-rule`    | `#50975C`                | Local offer summary rules and badge borders                                  |
| `--summary-padding` | `clamp(20px, 4vw, 44px)` | Local summary inset and column gap                                           |
| `--arrow-size`      | `40px`                   | Local listing-card arrow disc and column                                     |
| Primary hover       | `#2B3B30`                | Literal value in P                                                           |

The wrapper is capped at 1184 px including padding. Above 760 px the introduction, listing cards and offer summary use parallel columns. At 760 px and below, primary content stacks, with a dedicated right arrow column on each listing card. At 480 px and below, the introductory illustration is hidden, the header gets shorter, and filter padding tightens. Standard strokes are 1 px. Focus is a 2 px outline with 4 px offset, in green on light surfaces and mint on the header wordmark link.

| Type role           | Confirmed style                                                                                               |
| ------------------- | ------------------------------------------------------------------------------------------------------------- |
| Listing page title  | `clamp(2.45rem, 5.2vw, 4.8rem)`, 800, line height 1.02, tracking −0.067em                                     |
| Offer page title    | `clamp(1.875rem, 4.45vw, 3.75rem)`, 800, line height 1.05, tracking inherited from the page title             |
| Results heading     | 1.625rem, default h2 bold, line height 1.2, tracking −0.038em                                                 |
| Listing role title  | `clamp(1.1875rem, 1.55vw, 1.375rem)`, 800, line height 1.2, tracking −0.03em                                  |
| Description heading | 1.25rem, default h2 bold, line height 1.35, tracking −0.025em                                                 |
| Body and controls   | Default body 1rem and line height 1.5. Action buttons 650. Filters and field label .875rem/650                |
| Supporting labels   | Usually .875rem. Dark-bar labels and inline listing pay basis .8125rem                                        |
| Badge text          | .875rem/700, line height 1.3                                                                                  |
| Compensation amount | Listing 1rem/700. Offer `clamp(1.35rem, 2.15vw, 1.875rem)`/700. Both use tabular numerals and line height 1.4 |

## 1. Site frame

**Use and anatomy.** The full-width header and footer frame both screens. Inside the wrapper, the wordmark sits on the left and a right-aligned demo label on the right. The header wordmark is a link and has an accessible label. The footer wordmark is plain text. The separate skip link is the first keyboard stop and targets the main landmark. **Confirmed** [L1](evidence/listing-desktop.jpg), [L2](evidence/listing-mobile.jpg), [O1](evidence/offer-desktop.jpg), P `.site-header`, `.site-footer`, `.skip`.

**Variants, properties and layout.** Header has `Prototyp · fikcyjne oferty` and links to the results anchor. Footer has `Dane demonstracyjne` and 20 px vertical padding. Both use Ink, cream wordmark, live-text mint `.ai`, Divider for the secondary label and 18 px flex gap. The wordmark uses 1.4rem/800 and −0.06em tracking. The header has a minimum interior height of 68 px, or 58 px up to 480 px. The label is .8125rem, capped at 14ch on that breakpoint, where it wraps.

**Guidance and accessibility.** Keep the header brand link and footer text distinct in behavior. Use the text skip link before navigation and keep its focused state visible. **Prototype check:** activating the skip link in details moves focus to main without leaving the offer. **Implementation test:** confirm banner, main and contentinfo landmarks with assistive technology, the wordmark focus ring against Ink and the footer label after text enlargement. **To confirm:** production footer content and navigation scope. [WCAG 1.3.1, 2.4.1 and 2.4.7][wcag]

## 2. Listing introduction

**Use and anatomy.** The cream introduction contains the `Praca z AI` heading, a short description, the search form and an editorial illustration. The illustration is a decorative asset. The offer screen starts with a back link and summary. **Confirmed** [L1](evidence/listing-desktop.jpg), [L2](evidence/listing-mobile.jpg), P `.hero-grid`.

**Variants, properties and layout.** Heading and intro copy are text. The illustration is a single original image. Above 760 px its 230 px-tall slot shares the row with heading, copy and search, with a 46 px column gap and 36/34 px top/bottom padding. At 481–760 px the picture follows search in a 94 px slot. At ≤480 px the image is hidden. Intro copy uses Secondary, `clamp(.98rem, 1.5vw, 1.125rem)` and a 41ch max measure, with 14 px after the title. The bottom rule uses Divider.

**Guidance and accessibility.** Keep the category promise in live text and the search near the title. Use the illustrated slot on an entry screen where it provides context. Avoid putting category names or instructions inside the image. **Confirmed:** the decorative figure is hidden from the accessibility tree and the image has empty alt text. **Implementation test:** verify the reading order and that search remains usable when images are unavailable. [WCAG 1.1.1, 1.3.2 and 1.4.10][wcag]

## 3. Search field

**Use and anatomy.** A visible label, native search input and primary submit button form one text-search control. Pair it with category filters when both a query and a category can narrow the same results. **Confirmed** [L1](evidence/listing-desktop.jpg), [L2](evidence/listing-mobile.jpg), [L4](evidence/listing-empty.jpg), P `#search`, `#query`.

**Variants, properties and layout.** The initial query is empty. Label `Stanowisko, firma lub miasto`; example placeholder `np. Python, Kraków`. Empty, filled and focused appearances use the same anatomy. The field is fluid with a 48 px minimum height, 8/12 px vertical/horizontal padding, 8 px radius, Control border and White fill. The label is .875rem/650 and 6 px above the row. Field and `Szukaj` are 8 px apart. The input inherits the 1rem base size. The placeholder uses Secondary.

**Behavior.** Submit by activating `Szukaj` or pressing Enter. The prototype normalizes case and Polish diacritics and requires every word to match the combined role, company, location, work model, category or duties text. Search and category constraints intersect. Input edits take effect on submit. Focus goes to `Oferty pracy`.

**Guidance and accessibility.** Keep the visible label when the field contains text. Use the placeholder for examples. **Prototype check:** query with zero results shows a recovery card and focuses the results heading. **Implementation test:** check announced field name and result count, long translated labels, browser-native clear behavior and text spacing. **To confirm:** production search fields, live versus submit search and server failure behavior. [WCAG 2.1.1, 3.3.2 and 4.1.2][wcag]

## 4. Action button

**Use and anatomy.** A native text button triggers an action. Dark primary is used for form submit and application. White outlined recovery is used to clear filters. Category choices use their own pressed-state variant. **Confirmed** [L1](evidence/listing-desktop.jpg), [L4](evidence/listing-empty.jpg), [O1](evidence/offer-desktop.jpg), [O3](evidence/offer-no-pay.jpg), P `.primary`, `.reset`.

| Variant             | Observed label and scope | Appearance and behavior                                           |
| ------------------- | ------------------------ | ----------------------------------------------------------------- |
| Primary, fit in row | `Szukaj`                 | Ink fill, White text, submits search                              |
| Primary, full width | `Aplikuj`                | Same style, spans the terms column, exposes demo feedback beneath |
| Outlined recovery   | `Wyczyść filtry`         | White fill, Ink stroke/text, clears query and category            |

**Geometry and states.** All use 46 px min height, 8/16 px padding, 8 px radius, 1 px Ink border and 650 weight on the inherited base size. The search row can stretch its button to the 48 px field. Primary hover changes to `#2B3B30`, recovery hover to Paper, and focus uses the global outline. The application demo message is .875rem with 10 px separation. P defines no pending, disabled or successful-submission display.

**Guidance and accessibility.** Keep labels verb-led. Use a button for submitting or changing state and a link for opening another view or an external application page. **Implementation test:** verify Enter and Space, name, hit area, focus and announcement of application feedback. **To confirm:** the real destination and pending, error and confirmation states for applications. [APG button][apg-button] · [WCAG 2.1.1, 2.5.8 and 4.1.3][wcag]

## 5. Category filter

**Use and anatomy.** The labelled group contains four text toggle buttons, a checkmark in the selected button and an explanatory line below. Each button sets the category constraint on the same list. Badge labels in cards convey category information without applying a filter. **Confirmed** [L1](evidence/listing-desktop.jpg), [L3](evidence/listing-filtered.jpg), [L4](evidence/listing-empty.jpg), P `.filters`, `.filter`, `categoryHelp`.

**Variants and properties.** Exactly one pressed button. Initial value `Wszystkie`, with a brief explanation of all three categories. `Build` covers solutions, tools and integrations. `Apply` covers AI in daily work and process improvement. `Lead` covers AI initiatives and priorities. Selected is Mint with Ink outline and a visible check, unselected is White with Control border and Paper hover. The label stays stable as `aria-pressed` changes. The help line and total update together.

**Geometry and type.** Buttons are at least 44 px high, use 8 px radius and .875rem/650 text. The group wraps with 8 px gap. Button padding is 6/13 px, with horizontal padding reduced to 10 px at ≤480 px. The selected check sits 6 px from text. The help line is .875rem Secondary, 10 px below the group.

**Guidance and accessibility.** Use the selected check and programmatic state alongside color. Keep all categories reachable when the row wraps. **Prototype check:** keyboard Space changes each category and returns the corresponding two demo results. **Implementation test:** verify announced group name and pressed state, visible focus and count announcements without unexpected focus changes. **To confirm:** whether the product needs multiple selection or persistence beyond the current page session. [APG toggle button][apg-button] · [WCAG 1.4.1, 2.4.7 and 4.1.2][wcag]

## 6. Results heading and empty state

**Use and anatomy.** Results start with `Oferty pracy` and a dynamic count. A positive count displays a list of offer cards. Zero matches presents a card with `Brak pasujących ofert`, a recovery explanation and an outlined `Wyczyść filtry` action. **Confirmed** [L1](evidence/listing-desktop.jpg), [L3](evidence/listing-filtered.jpg), [L4](evidence/listing-empty.jpg), P `.results-heading`, `#count`, `#empty`.

**Variants and properties.** The count is an integer with Polish plural forms `oferta`, `oferty`, `ofert`. Confirmed examples include `6 ofert`, `2 oferty` and `0 ofert`. P also defines the one-result form. The heading and count remain in both filled and empty states. The list and recovery card are mutually exclusive. Prototype reset clears both filters and restores focus to `Wszystkie`.

**Geometry and type.** Sage full-width surface. The heading and count share a wrap-capable baseline row and use 1.625rem bold and .875rem Secondary respectively. The row has 14 px bottom padding, with a 24 px top margin reduced to 20 px at ≤480 px. The empty card uses White, Divider and Radius, 24 px vertical by 20 px horizontal padding, with 6/16 px gaps around its explanatory copy.

**Guidance and accessibility.** Show the cause and a recovery action beside the zero count. Reserve separate messaging for unavailable data or a failed search. **Confirmed:** the count is a polite status region. **Implementation test:** verify that zero results and reset are announced and that the status does not repeat unnecessarily after the heading receives focus. **To confirm:** first-load, disconnected, service-error and no-inventory states. [WCAG 4.1.3 status messages][wcag-status]

## 7. Listing card

**Use and anatomy.** One full-width card per offer. It contains a linked role title, employer and category badges, the compensation block, location/model/contract line and a decorative right-arrow disc. Use a listing card to compare multiple offers. Use the summary panel for an individual decision. **Confirmed** [L1](evidence/listing-desktop.jpg), [L2](evidence/listing-mobile.jpg), [L3](evidence/listing-filtered.jpg), P `.job-row`.

**Properties and states.** Title, employer, category, location, model and contract are text from the offer record. Salary can be present or absent. Short titles, long wrapped titles and several locations share the same layout. The default card is White with Divider border and Sage arrow disc. Hover or focus within changes the border to Focus and disc to Mint. The title underlines on hover or keyboard focus. The arrow is decorative and its area is part of the title link's stretched click target.

**Geometry and type.** Cards have 10 px vertical gap in the list, 8 px radius and a 1 px outline. Wide grid proportions are 1.5fr for role and badges, .95fr for terms and 40 px for the arrow. Wide padding is 17/20 px and column gap 24 px. At ≤760 px padding and grid gap become 14 px and 10 px, terms stack below a rule and the 40 px arrow spans both content rows, vertically centered. Title is 19 px at 390 px and 22 px at 1440 px with weight 800. Terms are .875rem below the compensation amount.

**Guidance and accessibility.** Keep compensation aligned across results and let role names wrap. Use one descriptive link and one focus stop per card. Avoid adding controls inside the existing stretched-link area until it has an interaction design. **Prototype check:** Enter on the title and clicking the arrow area open the same offer. **Implementation test:** verify link names when titles repeat, focus ring clipping, text resize and no hidden content at 320 CSS px. [APG link][apg-link] · [WCAG 2.4.3, 2.4.4, 2.4.11 and 1.4.10][wcag]

## 8. Offer badge

**Use and anatomy.** A noninteractive text chip identifies the employer or category. The pair sits below the role title on a listing card and above it in the detail summary. **Confirmed** [L1](evidence/listing-desktop.jpg), [L2](evidence/listing-mobile.jpg), [O1](evidence/offer-desktop.jpg), [O3](evidence/offer-no-pay.jpg), P `.job-badge`, `.summary-meta`.

| Variant  | Listing card                               | Offer summary                             | Value                |
| -------- | ------------------------------------------ | ----------------------------------------- | -------------------- |
| Employer | Sage fill, Ink text, Divider border        | Paper fill, Ink text, summary rule border | Employer name        |
| Category | Soft Mint fill, Focus text, Divider border | Same fill and text, summary rule border   | Build, Apply or Lead |

**Geometry and states.** Both use 3/8 px vertical/horizontal padding, 6 px radius, 1 px stroke and .875rem/700 with line height 1.3. Chips wrap in their parent. Listing gaps are 5 px row and 10 px column, with 8 px below the title before the chips. Summary gap is 6 px, with 16 px before the title. There is no press or hover state for the badge itself.

**Guidance and accessibility.** Use actual employer or category text. Keep the category names visible in full and distinguish static chips from the mint checked filter. Avoid using a colored badge alone to indicate filter state. **Implementation test:** check long employer names, text spacing and screen-reader reading order in the two positions. **To confirm:** employer logo and unknown category treatment if the data model introduces them. [WCAG 1.4.1, 1.4.3 and 1.4.12][wcag]

## 9. Compensation and work terms

**Use and anatomy.** Show monetary amount and calculation basis as a unit. Location, work model and agreement type follow. The listing uses a compact line separated by middle dots. Details use a definition list with separately labelled values. **Confirmed** [L1](evidence/listing-desktop.jpg), [L2](evidence/listing-mobile.jpg), [O1](evidence/offer-desktop.jpg), [O3](evidence/offer-no-pay.jpg), P `pay()`, `terms()`, `.offer-facts`.

| Value condition              | Listing                                               | Offer detail                                       |
| ---------------------------- | ----------------------------------------------------- | -------------------------------------------------- |
| Known monthly B2B pay        | Amount with inline `netto + VAT / mies.`              | `Wynagrodzenie`, amount, basis below               |
| Known hourly B2B pay         | Amount with inline `netto + VAT / godz.`              | Same summary variant, with hourly basis            |
| Known monthly employment pay | Amount with inline `brutto / mies.`                   | Same summary variant, with gross basis             |
| No supplied amount           | `Wynagrodzenie niepodane` occupies the usual pay slot | Same fallback replaces the label, amount and basis |

**Properties and layout.** The fixtures pair a formatted amount and basis when pay exists. The listing amount is 1rem/700 and inline basis .8125rem/500. Detail pay is larger, with .875rem basis on a new line. Terms cover a single city or multiple cities, hybrid/remote/on-site and B2B/employment. The detail splits each term into a 6rem label column and flexible content, with 12 px gap, 7 px vertical padding and a 1 px summary rule.

**Guidance and accessibility.** Preserve `brutto`, `netto`, VAT and the period with the amount. Use the written fallback for missing data. Avoid presenting hourly and monthly figures as equivalent. **Implementation test:** verify announced labels and units, with readable wrapping under high zoom and multiple locations. **To confirm:** numeric source format, mixed contracts or multiple published ranges, and currency policy. [WCAG 1.3.1 and 1.4.10][wcag]

## 10. Back link

**Use and anatomy.** An underlined local link leads from any offer to the results. Its left arrow is decorative, and `Wróć do ofert` remains readable without it. **Confirmed** [O1](evidence/offer-desktop.jpg), [O2](evidence/offer-mobile.jpg), P `.back`, `route()`.

**Properties, style and behavior.** One variant and destination in scope. On Sage, the text is Focus green, .875rem/650, offset by 3 px from the underline, with an 8 px arrow gap and 44 px minimum height. The shared focus outline applies. The link targets `#oferty`. Returning to the active prototype restores the earlier list and query state and returns focus to the previous card link, with the results heading as a fallback when that link cannot be found.

**Guidance and accessibility.** Keep the link before the offer summary and use destination text rather than a bare arrow. Use link semantics for navigation. **Prototype check:** return focus on the original card. **Implementation test:** verify back from direct links, after filter changes and with history or reload in the production router. **To confirm:** how filters persist across reloads and how navigation behaves outside this flow. [APG link][apg-link] · [WCAG 2.4.3 and 2.4.4][wcag]

## 11. Offer summary

**Use and anatomy.** A single Mint panel groups employer and category badges, role h1, compensation, the three work terms and one `Aplikuj` action. The status text beneath the action only takes space when populated. Use this panel once at the beginning of a specific offer. **Confirmed** [O1](evidence/offer-desktop.jpg), [O2](evidence/offer-mobile.jpg), [O3](evidence/offer-no-pay.jpg), P `.summary`, `#apply-note`.

**Variants, geometry and typography.** The desktop layout uses a 1.45fr title column and a 1fr terms column, divided by the local rule. Both gap and outer padding use Summary padding, 20–44 px. The panel starts 8 px below the back link and uses 8 px radius. At ≤760 px the title precedes the facts and action in one column, with a horizontal divider and 14 px padding above terms. The role title uses the offer display style. Pay and badge styles are documented in their own cards. With no amount, the summary displays the textual fallback in the pay position.

**Guidance and accessibility.** Keep decision-critical terms and action ahead of the editorial content on mobile. Use the visible dark primary action and put contextual feedback beneath it. Avoid obscuring unavailable pay. **Prototype check:** navigation focuses the role heading, and applying shows `To oferta demonstracyjna. Zgłoszenia są wyłączone.` **Implementation test:** verify status announcement, title wrapping, focus and actionable content at zoom. **To confirm:** whether apply opens a form, redirects or submits and what information is required for each outcome. [WCAG 1.3.2, 2.4.3 and 4.1.3][wcag]

## 12. Offer description card

**Use and anatomy.** A section has a visible h2 plus paragraph or list content. The three sections are ordered `O roli`, `Zakres obowiązków`, `Wymagania`. Each has its own White card on the Sage offer background. **Confirmed** [O1](evidence/offer-desktop.jpg), [O2](evidence/offer-mobile.jpg), P `.description`, `.description-section`.

**Variants, properties and layout.** Overview and requirements show paragraphs. Responsibilities show a bulleted list with green markers. The section heading and content are visible text. The number of bullets in the fixtures is three. Cards use 12 px gap, 8 px radius, 1 px Divider strokes and `clamp(16px, 3vw, 28px)` padding. The card group sits 18–32 px below the summary. Desktop uses a 1fr heading column and 2.5fr content column with 28 px gap. At ≤760 px the heading sits above the content with 8 px gap. Headings are 1.25rem bold, body 1rem/1.5 with a 62ch max measure, list indent 20 px and item gap 4 px.

**Guidance and accessibility.** Use the section name as heading and preserve the distinction between prose and a real list. Allow content to extend the card height. Avoid using the Mint summary for long paragraphs. **Confirmed:** sections are labelled by their headings. **Implementation test:** verify heading and list navigation with a screen reader and long, translated content at zoom. **To confirm:** missing sections, rich text, links and lengthy requirements in real offers. [WCAG 1.3.1, 1.4.4 and 1.4.12][wcag]

## Observed screen and state combinations

| Composition                     | Pattern and property combination                                                                          | Evidence                                                            |
| ------------------------------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Initial listing                 | Dark frame, cream introduction, empty query, selected `Wszystkie`, six cards across Build, Apply and Lead | L1, L2                                                              |
| Filtered listing                | Selected Build, matching explanatory line, two Build cards                                                | L3. Apply and Lead were also exercised in P, each with two fixtures |
| Search and filter with no match | Submitted query and selected Build, zero count, empty card with reset                                     | L4                                                                  |
| Listing card with a long title  | Wrapped title, employer and category badges, hourly B2B pay and multiple cities                           | L1                                                                  |
| Listing card without pay        | Fallback in pay column, normal work terms and category badge                                              | L1                                                                  |
| Offer with pay                  | Paid Build offer, employer/category above title, terms and application action, three description cards    | O1, O2                                                              |
| Offer without pay               | Apply category, no-pay fallback, remote work and employment contract, demo feedback below the button      | O3                                                                  |

## Accessibility checks and review decisions

**Recommended target** is WCAG 2.2 AA for the web interface. APG is interaction guidance. Browser checks on the prototype covered keyboard category selection, reset and return focus, opening a result, direct offer links, visual reflow at 1440/640/390/320 px, and the demonstration feedback. Screen-reader announcements, browser zoom with text-spacing overrides, touch and cross-browser behavior remain implementation tests.

| Check                                                      | Confirmed in prototype or expected result                                                                                                                                                                                                                                                                                                                                  |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Text contrast · 1.4.3 AA                                   | Calculated from solid CSS colors using WCAG relative luminance, rounded to two decimals. Cream on Ink 15.40:1, header label on Ink 11.37:1, Secondary on Sage 5.70:1, Focus on Soft Mint 6.91:1, Ink on Mint 11.91:1. Minimum 4.5:1 for normal text and 3:1 for qualifying large text.                                                                                     |
| Non-text contrast · 1.4.11 AA                              | Control border on Sage 3.52:1, on Paper 3.64:1. Divider on Sage is 1.31:1 and acts as decorative separation. Review any reuse where that border or state indicator is needed to identify a control. The 3:1 requirement applies to meaningful boundaries or indicators against adjacent colors, with exceptions including inactive controls and unmodified UA appearances. |
| Focus and keyboard · 2.1.1 A, 2.4.3 A, 2.4.7 AA, 2.4.11 AA | Recheck a visible, non-obscured focus indicator on both light and dark surfaces. Verify card hit area, title focus on entry and restoration when returning.                                                                                                                                                                                                                |
| Target size · 2.5.8 AA                                     | Search input 48 px minimum height, main buttons 46 px, filters and back link 44 px. Verify the actual two-dimensional targets in the production UI. The criterion is generally 24 × 24 CSS px with exceptions including sufficient spacing, equivalent controls and inline targets. The decorative arrow is not a separate focus target.                                   |
| Reflow and text · 1.4.4, 1.4.10 and 1.4.12 AA              | Verify 200% text enlargement, a 320 CSS px viewport equivalent for vertical scrolling, and WCAG text-spacing overrides without losing content or functionality. Use real long titles, employer names and employment terms.                                                                                                                                                 |
| Names and live feedback · 4.1.2 A, 4.1.3 AA                | Confirm stable toggle labels and that assistive technology announces count, no results and application feedback without an extra move of focus to the message.                                                                                                                                                                                                             |

**Open design decisions**

- Define the real application path and its pending, error and confirmation states.
- Define production listing states for loading, network failure and a board with no published inventory.
- Confirm how pay ranges, missing data and multiple contracts are represented in the product model.
- Decide which category and search conditions survive navigation, reload or a shared link.
- Confirm the content policy for optional description sections and any future employer logo.

**Sources**  
[Current listing prototype](examples/index.html) · [Current offer prototype](examples/index.html#oferta/ai-engineer) · [W3C WCAG 2.2][wcag] · [W3C Quick Reference][quickref] · [W3C APG Button][apg-button] · [W3C APG Link][apg-link] · [W3C Understanding Status Messages][wcag-status]

[wcag]: https://www.w3.org/TR/WCAG22/
[quickref]: https://www.w3.org/WAI/WCAG22/quickref/
[apg-button]: https://www.w3.org/WAI/ARIA/apg/patterns/button/
[apg-link]: https://www.w3.org/WAI/ARIA/apg/patterns/link/
[wcag-status]: https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html
