import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import posthog from "posthog-js";
import { PostHogProvider } from "posthog-js/react";
import { initPostHog } from "./lib/posthog";
import ErrorBoundary from "./components/ErrorBoundary";
import "./App.css"
import App from "./App";

// Initialise before the tree mounts so the first event is never missed
initPostHog();

const root = document.getElementById("root");
if (!root) throw new Error("Root element #root not found in index.html");

createRoot(root).render(
  <StrictMode>
    <ErrorBoundary>
      <PostHogProvider client={posthog}>
        <HelmetProvider>
          <App />
        </HelmetProvider>
      </PostHogProvider>
    </ErrorBoundary>
  </StrictMode>
);