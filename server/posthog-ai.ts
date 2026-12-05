import { PostHog } from "posthog-node";

export type AiObservabilityClient = Pick<PostHog, "captureAi" | "shutdown">;

type AiGeneration = {
  distinctId?: string;
  traceId: string;
  model: string;
  input: { role: "system" | "user"; content: string }[];
  output?: string;
  inputTokens?: number;
  outputTokens?: number;
  latency: number;
  httpStatus?: number;
  isError?: boolean;
};

export function createAiObservabilityClient(options: {
  projectToken: string | undefined;
  host: string | undefined;
  reportMissing?: boolean;
}): AiObservabilityClient | undefined {
  const projectToken = options.projectToken?.trim();
  const host = options.host?.trim();
  if (!projectToken || !host) {
    if (options.reportMissing) {
      if (!projectToken)
        console.warn(
          "VITE_PUBLIC_POSTHOG_PROJECT_TOKEN variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once VITE_PUBLIC_POSTHOG_PROJECT_TOKEN is configured",
        );
      if (!host)
        console.warn(
          "VITE_PUBLIC_POSTHOG_HOST variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once VITE_PUBLIC_POSTHOG_HOST is configured",
        );
    }
    return undefined;
  }
  return new PostHog(projectToken, { host, privacyMode: false });
}

/** Queued AI capture must never delay or fail the OpenAI request it observes. */
export function captureAiGeneration(
  client: AiObservabilityClient | undefined,
  generation: AiGeneration,
) {
  if (!client) return;
  try {
    void Promise.resolve(
      client.captureAi({
        distinctId: generation.distinctId,
        event: "$ai_generation",
        properties: {
          $ai_trace_id: generation.traceId,
          $ai_session_id: null,
          $ai_span_name: "screening_question_proposal",
          $ai_model: generation.model,
          $ai_provider: "openai",
          $ai_input: generation.input,
          ...(generation.output
            ? { $ai_output_choices: [{ role: "assistant", content: generation.output }] }
            : {}),
          ...(generation.inputTokens === undefined
            ? {}
            : { $ai_input_tokens: generation.inputTokens }),
          ...(generation.outputTokens === undefined
            ? {}
            : { $ai_output_tokens: generation.outputTokens }),
          $ai_latency: generation.latency,
          ...(generation.httpStatus === undefined
            ? {}
            : { $ai_http_status: generation.httpStatus }),
          ...(generation.isError ? { $ai_is_error: true } : {}),
        },
      }),
    ).catch(() => {});
  } catch {
    // Observability failure is intentionally isolated from the model request.
  }
}
