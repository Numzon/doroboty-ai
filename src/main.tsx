import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./features/prototype/app";
import { initAnalytics } from "./features/prototype/analytics";
import { AppErrorBoundary } from "./features/prototype/error-boundary";
import "./app/globals.css";
initAnalytics(import.meta.env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim());
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </StrictMode>,
);
