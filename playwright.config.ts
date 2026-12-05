import { defineConfig, devices } from "@playwright/test";
export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: "http://127.0.0.1:3106",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  // Journeys run against the production server built by `npm run build`, without an OpenAI key.
  webServer: {
    command: "node dist-server/production.js",
    url: "http://127.0.0.1:3106/healthz",
    env: { PORT: "3106", HOST: "127.0.0.1", OPENAI_API_KEY: "" },
    reuseExistingServer: false,
  },
});
