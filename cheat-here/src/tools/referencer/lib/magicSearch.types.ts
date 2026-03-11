import type { SourceType } from "../Types";

// ─── Input Parser ─────────────────────────────────────────────────────────────

export type InputKind = "isbn" | "doi" | "youtube" | "url";

export interface ParsedInput {
  kind: InputKind;
  raw: string;        // The original trimmed string
  normalised: string; // Cleaned value passed to the API (e.g. bare ISBN/DOI)
}

// ─── API Response — what the backend returns ──────────────────────────────────
// This is the normalised contract regardless of which upstream API was called.

export interface LookupSuccess {
  ok: true;
  sourceType: SourceType;   // Maps directly into CitationFormData["type"]
  title: string;
  authors: string;          // Semi-colon separated: "Smith John; Doe Jane"
  year: string;
  publisher?: string;
  city?: string;
  url?: string;
  journalName?: string;
  volume?: string;
  issue?: string;
  pageNumbers?: string;
  isOrg?: boolean;
}

export interface LookupError {
  ok: false;
  message: string;
}

export type LookupResponse = LookupSuccess | LookupError;

// ─── Hook state ───────────────────────────────────────────────────────────────

export type MagicSearchStatus = "idle" | "detecting" | "fetching" | "done" | "error";

export interface MagicSearchState {
  status: MagicSearchStatus;
  detectedKind: InputKind | null;
  error: string | null;
}