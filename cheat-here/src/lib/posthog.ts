import posthog from "posthog-js";

// ─── Types ────────────────────────────────────────────────────────────────────

interface PostHogConfig {
  apiKey: string;
  host:   string;
}

// ─── Singleton guard ──────────────────────────────────────────────────────────
// Vite HMR can re-execute modules in dev; this prevents double-init.

let initialised = false;

export function initPostHog(): void {
  if (initialised) return;

  const config: PostHogConfig = {
    apiKey: import.meta.env.VITE_PUBLIC_POSTHOG_KEY  as string,
    host:   import.meta.env.VITE_PUBLIC_POSTHOG_HOST as string,
  };

  if (!config.apiKey) {
    console.warn("[posthog] VITE_POSTHOG_KEY is not set — analytics disabled.");
    return;
  }

  const host = config.host || "https://eu.i.posthog.com";

  posthog.init(config.apiKey, {
    api_host: host,
    ui_host:  "https://us.posthog.com",

    // "identified_only" was silently suppressing anonymous events on the
    // PostHog "Getting started" screen. "always" lets every event through.
    person_profiles: "always",

    capture_pageview:  false, // fired manually via PostHogPageTracker
    capture_pageleave: true,
    autocapture:       false, // explicit events only

    // ── DO NOT opt_out_capturing() in dev ─────────────────────────────────────
    // The previous `loaded` callback called ph.opt_out_capturing() when
    // import.meta.env.DEV was true. Since netlify dev sets NODE_ENV=development,
    // PostHog would initialise and then immediately silence itself — causing the
    // dashboard to sit on "Waiting for events…" permanently.
    // To separate dev noise from prod data, use a second PostHog project with
    // its own API key in .env.local instead of opting out here.
  });

  initialised = true;
}

// Re-export the singleton so hooks and AuthContext can import it directly
export { posthog };