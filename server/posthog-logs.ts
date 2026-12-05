import { OTLPLogExporter } from "@opentelemetry/exporter-logs-otlp-http";
import { resourceFromAttributes } from "@opentelemetry/resources";
import { BatchLogRecordProcessor, LoggerProvider } from "@opentelemetry/sdk-logs";

type LogAttributes = Record<string, boolean | number | string>;

export type PostHogLogs = {
  info(body: string, attributes?: LogAttributes): void;
  shutdown(): Promise<void>;
};

/**
 * Creates an isolated OTLP logger. Only records emitted through this object leave the process;
 * existing console and application loggers remain local.
 */
export function createPostHogLogs(options: {
  projectToken: string | undefined;
  host: string | undefined;
  environment?: string;
  reportMissing?: boolean;
}): PostHogLogs | undefined {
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

  try {
    const provider = new LoggerProvider({
      resource: resourceFromAttributes({
        "service.name": "doroboty-ai-server",
        "deployment.environment": options.environment ?? "development",
      }),
      processors: [
        new BatchLogRecordProcessor({
          exporter: new OTLPLogExporter({
            url: new URL("i/v1/logs", `${host.replace(/\/+$/, "")}/`).toString(),
            headers: { Authorization: `Bearer ${projectToken}` },
          }),
        }),
      ],
    });
    // Do not use the global logs API: it can be disconnected when OTel package versions differ.
    const logger = provider.getLogger("doroboty-ai-posthog");
    return {
      info(body, attributes) {
        try {
          logger.emit({ severityText: "info", body, attributes });
        } catch {
          // Logging must never affect the request this record describes.
        }
      },
      shutdown: () => provider.shutdown(),
    };
  } catch {
    if (options.reportMissing)
      console.warn(
        "VITE_PUBLIC_POSTHOG_HOST variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once VITE_PUBLIC_POSTHOG_HOST is configured",
      );
    return undefined;
  }
}
