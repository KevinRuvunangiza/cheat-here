import type { SourceType } from "../Types";

// ─── Input Parser ─────────────────────────────────────────────────────────────

export type InputKind = "isbn" | "doi" | "youtube" | "url" | "book_search";

export interface ParsedInput {
  kind: InputKind;
  raw: string;        // The original trimmed string
  normalised: string; // Cleaned value passed to the API (e.g. bare ISBN/DOI)
}

// ─── Book Search Results ──────────────────────────────────────────────────────

export interface BookSearchResult {
  key: string;        // Open Library work key — unique ID for deduplication
  title: string;
  authors: string;    // Semi-colon separated
  year: string;
  publisher: string;
  isbn: string;       // First available ISBN — used to fetch full metadata on select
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

export interface SearchSuccess {
  ok: true;
  results: BookSearchResult[];
}

export type LookupResponse = LookupSuccess | LookupError;
export type SearchResponse = SearchSuccess | LookupError;

// ─── Hook state ───────────────────────────────────────────────────────────────

export type MagicSearchStatus =
  | "idle"
  | "detecting"
  | "searching"   // title search in progress
  | "results"     // showing book picker
  | "fetching"    // fetching full metadata after pick
  | "done"
  | "error";

export interface MagicSearchState {
  status: MagicSearchStatus;
  detectedKind: InputKind | null;
  error: string | null;
  searchResults: BookSearchResult[];
}