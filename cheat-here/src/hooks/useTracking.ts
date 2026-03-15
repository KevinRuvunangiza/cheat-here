import { useCallback } from "react";
import { useLocation } from "react-router-dom";
import { posthog } from "../lib/posthog";
import type { StyleKey, SourceType } from "../tools/referencer/Types";

// ─── Event catalogue ──────────────────────────────────────────────────────────
// Every event in the app lives here. TypeScript enforces the shape at every
// call site — misspell a name or pass wrong props → compile error.

export interface TrackingEvents {
  // ── Page ──────────────────────────────────────────────────────────────────
  Page_Viewed: {
    path:  string;
    title: string;
  };

  // ── Auth ──────────────────────────────────────────────────────────────────
  Auth_Google_Clicked:     { tab: string };
  Auth_Sign_Up_Attempted:  Record<string, never>;
  Auth_Sign_Up_Success:    Record<string, never>;
  Auth_Sign_In_Attempted:  Record<string, never>;
  Auth_Sign_In_Success:    { method: "email" | "google" };
  Auth_Sign_In_Failed:     { method: "email" | "google"; reason: string };
  Auth_Sign_Up_Failed:     { reason: string };
  Auth_Signed_Out:         Record<string, never>;
  Auth_Modal_Closed: { method: "x_button" | "backdrop" | "escape_key"; tab: "signin" | "signup"; had_input: boolean };

  // ── Nudge modal ────────────────────────────────────────────────────────────
  Nudge_Modal_Shown:     { trigger: "second_reference" | "save_button" };
  Nudge_Modal_Dismissed: { method: "x_button" | "backdrop" | "maybe_later" };
  Nudge_CTA_Clicked:     { cta: "sign_up" | "sign_in" };

  // ── Referencer ────────────────────────────────────────────────────────────
  Reference_Generated: {
    style:        StyleKey;
    source_type:  SourceType;
    is_logged_in: boolean;
    ref_count:    number;
  };
  Reference_Deleted: {
    source_type: SourceType;
  };
  Reference_Copied: {
    mode: "full" | "inline" | "all";
  };
  Magic_Search_Used: {
    detected_kind: "isbn" | "doi" | "youtube" | "url" | "book_search";
  };

  // ── Save list ─────────────────────────────────────────────────────────────
  List_Save_Started: {
    citation_count: number;
    is_logged_in:   boolean;
  };
  List_Saved: {
    citation_count: number;
    list_id:        string;
    style:          string;
  };
  List_Save_Failed: {
    reason: string;
  };

  // ── Dashboard ─────────────────────────────────────────────────────────────
  List_Created:               { name_length: number; from: string };
  List_Renamed:               { list_id: string };
  List_Deleted:               { list_id: string; citation_count: number };
  List_Opened:                { list_id: string; citation_count: number };
  List_Copy_All:              { list_id: string; citation_count: number };
  List_Citation_Deleted:      { list_id: string };
  List_Loaded_Into_Referencer:{ list_id: string; citation_count: number };

  // ── CTA / Marketing ───────────────────────────────────────────────────────
  CTA_Clicked: {
    label:    string;
    location: string;
  };
}

export type EventName = keyof TrackingEvents;

// ─── Hook ─────────────────────────────────────────────────────────────────────

export interface UseTrackingReturn {
  trackEvent:  <E extends EventName>(event: E, properties: TrackingEvents[E]) => void;
  trackPageView: () => void;
}

export function useTracking(): UseTrackingReturn {
  const location = useLocation();

  const trackEvent = useCallback(
    <E extends EventName>(event: E, properties: TrackingEvents[E]) => {
      try {
        posthog.capture(event, properties as Record<string, unknown>);
      } catch (err) {
        console.warn("[tracking] capture failed:", err);
      }
    },
    []
  );

  const trackPageView = useCallback(() => {
    try {
      posthog.capture("Page_Viewed", { path: location.pathname, title: document.title });
    } catch (err) {
      console.warn("[tracking] pageview failed:", err);
    }
  }, [location.pathname]);

  return { trackEvent, trackPageView };
}