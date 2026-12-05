import type { CaptureResult, PostHog } from "posthog-js";

/**
 * Anonymous product analytics (SYS-15), active only in builds with VITE_PUBLIC_POSTHOG_PROJECT_TOKEN.
 * PostHog EU only; the CSP in server/production.ts and vercel.json allows just these hosts: ingestion,
 * and the asset host for the project's remote configuration (JSON, never scripts).
 */
export const POSTHOG_HOST = "https://eu.i.posthog.com";
export const POSTHOG_ASSETS_HOST = "https://eu-assets.i.posthog.com";

type Client = Pick<PostHog, "capture" | "captureException">;
type EventProperties = Record<string, string | number | boolean>;
type PageLocation = Pick<Location, "origin" | "pathname" | "hash">;

let client: Promise<Client | null> = Promise.resolve(null);

/** Hash route without its query: search terms and filters are free text and never leave the browser. */
export function routePath(hash: string) {
  return hash.replace(/^#/, "").split("?")[0] || "/";
}

function withoutQueries(href: string) {
  const [page, hash] = href.split("#");
  const base = page.split("?")[0];
  return hash === undefined ? base : `${base}#${routePath(hash)}`;
}

/**
 * Runs on every event before it is sent. URL properties come from window.location and may carry
 * queries; PostHog also drops the hash, so $current_url and $pathname would never show the route.
 */
export function sanitizeEvent(event: CaptureResult, location: PageLocation): CaptureResult {
  const properties = Object.fromEntries(
    Object.entries(event.properties).map(([key, value]) => [
      key,
      typeof value === "string" && value.startsWith(location.origin)
        ? withoutQueries(value)
        : value,
    ]),
  );
  properties.$pathname = routePath(location.hash);
  properties.$current_url = `${location.origin}${location.pathname}#${properties.$pathname}`;
  const sanitized: CaptureResult = { ...event, properties };
  // No person profiles: nothing may set person properties.
  delete sanitized.$set;
  delete sanitized.$set_once;
  return sanitized;
}

/** Session replay attribute mask: link targets lose hash-route queries (search text). */
export function maskReplayAttribute(name: string, value: string) {
  return name === "href" ? withoutQueries(value) : value;
}

/**
 * Privacy contract on top of sanitizeEvent:
 * - Autocapture skips typing surfaces, link targets (hash routes carry search queries) and everything
 *   inside a `ph-no-capture` container (candidate data, typed filter chips).
 * - Session replay masks every input value, blocks `ph-no-capture` containers and strips queries
 *   from recorded page and request URLs. Console logs are not recorded.
 */
export function initAnalytics(token: string | undefined) {
  if (!token) return;
  // Loaded on demand so builds without a token (local, tests, participant packages) never ship the SDK.
  // The recorder is bundled because the CSP allows no outside scripts.
  client = Promise.all([import("posthog-js"), import("posthog-js/dist/posthog-recorder")])
    .then(([{ default: posthog }]) => {
      posthog.init(token, {
        api_host: POSTHOG_HOST,
        defaults: "2026-08-30",
        // Cookieless and anonymous: a new random ID per page load, never linked to a prototype person.
        persistence: "memory",
        person_profiles: "never",
        respect_dnt: true,
        // Remote configuration is fetched so the project's replay setting applies; feature flags are unused.
        advanced_disable_feature_flags: true,
        disable_external_dependency_loading: true,
        autocapture: {
          css_selector_ignorelist: [
            ".ph-no-autocapture",
            "[data-ph-no-autocapture]",
            "input",
            "textarea",
            "select",
            "[contenteditable]",
          ],
          element_attribute_ignorelist: ["href"],
        },
        rageclick: false,
        capture_pageview: false,
        capture_pageleave: false,
        capture_dead_clicks: false,
        capture_heatmaps: false,
        capture_performance: false,
        session_recording: {
          maskAllInputs: true,
          // Links on the listing (view switch, pagination) carry the typed query in their href.
          maskAttributeFn: maskReplayAttribute,
          maskCapturedNetworkRequestFn: (request) => ({
            ...request,
            name: withoutQueries(request.name),
          }),
          // The AI proposal request body holds the employer's typed job description.
          recordHeaders: false,
          recordBody: false,
        },
        enable_recording_console_log: false,
        disable_surveys: true,
        disable_product_tours: true,
        disable_conversations: true,
        disable_web_experiments: true,
        capture_exceptions: {
          capture_unhandled_errors: true,
          capture_unhandled_rejections: true,
          capture_console_errors: false,
        },
        before_send: (event) => event && sanitizeEvent(event, window.location),
      });
      return posthog;
    })
    // An ad blocker may block the chunk; the app must keep working without analytics.
    .catch(() => null);
}

/** Event properties must be structural (counts, flags, enum values), never text a person typed. */
export function track(event: string, properties?: EventProperties) {
  void client.then((posthog) => posthog?.capture(event, properties));
}

export function trackPageview() {
  track("$pageview");
}

export function captureException(error: unknown) {
  void client.then((posthog) => posthog?.captureException(error));
}
