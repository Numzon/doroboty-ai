import { describe, expect, it } from "vitest";
import {
  createRateLimiter,
  generateScreeningQuestions,
  readAiLimits,
  ScreeningError,
} from "./screening-questions";

const input = {
  title: "AI Product Manager",
  description: "Prowadzisz rozwój produktu opartego na modelach językowych z zespołem inżynierów.",
  requirements: "Priorytetyzacja przy niepewnych danych\nPraca z ograniczeniami modeli",
};
const questions = [
  "Opisz decyzję produktową, którą podjąłeś przy niepełnych danych.",
  "Jak sprawdziłbyś, czy funkcja oparta na modelu jest gotowa do wdrożenia?",
];

function respond(body: unknown, status = 200) {
  const calls: { url: string; init: RequestInit }[] = [];
  const fetch = (async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    return new Response(JSON.stringify(body), { status });
  }) as unknown as typeof globalThis.fetch;
  return { fetch, calls };
}
const message = (content: unknown[]) => ({
  status: "completed",
  output: [{ type: "reasoning" }, { type: "message", content }],
});

describe("OpenAI screening question proposals", () => {
  it("sends only job context with a strict schema and returns the parsed questions", async () => {
    const { fetch, calls } = respond(
      message([{ type: "output_text", text: JSON.stringify({ questions }) }]),
    );
    await expect(
      generateScreeningQuestions(input, { apiKey: "test-key", model: "test-model", fetch }),
    ).resolves.toEqual(questions);
    const body = JSON.parse(String(calls[0].init.body));
    expect(calls[0].url).toBe("https://api.openai.com/v1/responses");
    expect(body).toMatchObject({
      model: "test-model",
      store: false,
      text: { format: { type: "json_schema", strict: true } },
    });
    expect(body.input).toContain(input.requirements);
    expect((calls[0].init.headers as Record<string, string>).Authorization).toBe("Bearer test-key");
  });
  it("turns refusals, incomplete output, invalid proposals and HTTP errors into Polish errors", async () => {
    const cases = [
      message([{ type: "refusal", refusal: "No" }]),
      { status: "incomplete", output: [] },
      message([{ type: "output_text", text: JSON.stringify({ questions: [questions[0]] }) }]),
    ];
    for (const body of cases) {
      const { fetch } = respond(body);
      await expect(
        generateScreeningQuestions(input, { apiKey: "k", model: "m", fetch }),
      ).rejects.toBeInstanceOf(ScreeningError);
    }
    const { fetch } = respond({ error: { message: "bad key" } }, 401);
    await expect(
      generateScreeningQuestions(input, { apiKey: "k", model: "m", fetch }),
    ).rejects.toThrow("OPENAI_API_KEY");
  });
});

describe("AI call limits", () => {
  it("frees a client's hourly and the site's daily allowance as the windows slide", () => {
    let now = 0;
    const limiter = createRateLimiter({ perClientPerHour: 1, perDay: 2 }, () => now);
    expect(limiter.take("a")).toBeNull();
    expect(limiter.take("a")).toEqual({ limit: "client", retryAfter: 3600 });
    now = 3_600_001;
    expect(limiter.take("a")).toBeNull();
    expect(limiter.take("b")).toEqual({ limit: "daily", retryAfter: 82_800 });
    now = 86_400_001;
    expect(limiter.take("b")).toBeNull();
  });
  it("defaults to 5 per hour and 200 per day and rejects non-positive values", () => {
    expect(readAiLimits({})).toEqual({ perClientPerHour: 5, perDay: 200 });
    expect(readAiLimits({ AI_LIMIT_PER_HOUR: "10" }).perClientPerHour).toBe(10);
    for (const bad of ["0", "-1", "2.5", "many"])
      expect(() => readAiLimits({ AI_LIMIT_PER_HOUR: bad })).toThrow("AI_LIMIT_PER_HOUR");
  });
});
