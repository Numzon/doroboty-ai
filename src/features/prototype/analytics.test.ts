import type { CaptureResult } from "posthog-js";
import { describe, expect, it } from "vitest";
import { HTML_CSP } from "../../../server/production";
import {
  maskReplayAttribute,
  POSTHOG_ASSETS_HOST,
  POSTHOG_HOST,
  routePath,
  sanitizeEvent,
} from "./analytics";

const origin = "https://doroboty.example";
const event = (properties: CaptureResult["properties"], extra: Partial<CaptureResult> = {}) =>
  ({ uuid: "1", event: "$pageview", properties, ...extra }) as CaptureResult;

describe("analytics privacy", () => {
  it("never sends typed search text from a hash-route query", () => {
    const hash = "#/oferty?query=Jan%20Kowalski&location=Krak%C3%B3w";
    const sent = sanitizeEvent(
      event({
        // PostHog drops the hash from $current_url but keeps the page query.
        $current_url: `${origin}/?utm_source=newsletter`,
        $prev_pageview_url: `${origin}/${hash}`,
        $referrer: "https://www.google.com/",
      }),
      { origin, pathname: "/", hash },
    );
    expect(sent.properties).toEqual({
      $current_url: `${origin}/#/oferty`,
      $prev_pageview_url: `${origin}/#/oferty`,
      $referrer: "https://www.google.com/",
      $pathname: "/oferty",
    });
    expect(JSON.stringify(sent)).not.toMatch(/Kowalski|Krak|newsletter/);
  });

  it("reports the hash route as the path, including the home page", () => {
    expect(routePath("#/app/aplikacje/abc?tab=cv")).toBe("/app/aplikacje/abc");
    expect(routePath("")).toBe("/");
    expect(routePath("#?query=x")).toBe("/");
    const home = sanitizeEvent(event({ $current_url: `${origin}/` }), {
      origin,
      pathname: "/",
      hash: "",
    });
    expect(home.properties).toEqual({ $current_url: `${origin}/#/`, $pathname: "/" });
  });

  it("drops person properties so no visitor profile is built", () => {
    const sent = sanitizeEvent(
      event({}, { $set: { name: "Anna Kowalska" }, $set_once: { $initial_current_url: "x" } }),
      { origin, pathname: "/", hash: "" },
    );
    expect(sent).not.toHaveProperty("$set");
    expect(sent).not.toHaveProperty("$set_once");
  });

  it("keeps typed search text out of link targets in session recordings", () => {
    expect(maskReplayAttribute("href", "#/oferty?query=Jan%20Kowalski&page=2")).toBe("#/oferty");
    expect(maskReplayAttribute("href", `${origin}/#/oferty?location=Krak%C3%B3w`)).toBe(
      `${origin}/#/oferty`,
    );
    expect(maskReplayAttribute("aria-label", "Strona 2")).toBe("Strona 2");
  });

  it("is allowed by the page CSP", () => {
    expect(HTML_CSP).toContain(`connect-src 'self' ${POSTHOG_HOST} ${POSTHOG_ASSETS_HOST};`);
    expect(HTML_CSP).toContain("script-src 'self';");
  });
});
