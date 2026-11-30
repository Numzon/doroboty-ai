import { describe, expect, it } from "vitest";
import { generateScreeningQuestions, ScreeningError } from "./screening-questions";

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
