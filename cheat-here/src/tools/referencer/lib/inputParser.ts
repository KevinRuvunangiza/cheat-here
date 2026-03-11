import type { ParsedInput, InputKind } from "./magicSearch.types";

// ─── Regex Definitions ────────────────────────────────────────────────────────

// ISBN-10 or ISBN-13 — with or without hyphens, optionally prefixed with "isbn:"
const ISBN_RE = /^(?:isbn[:\s]?)?(?:97[89][-\s]?)?\d{1,5}[-\s]?\d{1,7}[-\s]?\d{1,6}[-\s]?[\dX]$/i;

// DOI — raw "10.xxxx/..." or prefixed with https://doi.org/
const DOI_RE = /^(?:https?:\/\/(?:dx\.)?doi\.org\/)?(10\.\d{4,9}\/\S+)$/i;

// YouTube — standard watch, shortened youtu.be, or embed URLs
const YOUTUBE_RE =
  /^(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/i;

// General URL — anything with http(s):// or www.
const URL_RE = /^(?:https?:\/\/|www\.)\S+/i;

// ─── Normalisation Helpers ────────────────────────────────────────────────────

function stripIsbn(raw: string): string {
  return raw.replace(/^isbn[:\s]?/i, "").replace(/[-\s]/g, "").trim();
}

function extractDoi(raw: string): string {
  const match = raw.match(DOI_RE);
  return match ? match[1] : raw.trim();
}

// ─── Parser ───────────────────────────────────────────────────────────────────

export function parseInput(raw: string): ParsedInput | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (YOUTUBE_RE.test(trimmed)) {
    const normalised = trimmed.startsWith("http") ? trimmed : `https://${trimmed}`;
    return { kind: "youtube", raw: trimmed, normalised };
  }

  if (DOI_RE.test(trimmed)) {
    return { kind: "doi", raw: trimmed, normalised: extractDoi(trimmed) };
  }

  if (ISBN_RE.test(trimmed)) {
    return { kind: "isbn", raw: trimmed, normalised: stripIsbn(trimmed) };
  }

  if (URL_RE.test(trimmed)) {
    const normalised = trimmed.startsWith("http") ? trimmed : `https://${trimmed}`;
    return { kind: "url", raw: trimmed, normalised };
  }

  // Anything else — treat as a book title search
  // Minimum 3 characters to avoid firing on typos
  if (trimmed.length >= 3) {
    return { kind: "book_search", raw: trimmed, normalised: trimmed };
  }

  return null;
}

// ─── Display Labels ───────────────────────────────────────────────────────────

export const KIND_LABELS: Record<InputKind, string> = {
  isbn:        "ISBN detected",
  doi:         "DOI detected",
  youtube:     "YouTube video detected",
  url:         "URL detected",
  book_search: "Searching books…",
};

export const KIND_ICONS: Record<InputKind, string> = {
  isbn:        "📘",
  doi:         "📰",
  youtube:     "📺",
  url:         "🌐",
  book_search: "🔍",
};