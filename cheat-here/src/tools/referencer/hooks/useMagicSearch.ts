import { useState, useCallback, useRef } from "react";
import { parseInput, KIND_LABELS, KIND_ICONS } from "../lib/inputParser";
import type {
    LookupResponse,
    LookupSuccess,
    MagicSearchState,
    InputKind,
} from "../lib/magicSearch.types";
import type { CitationFormData, SourceType } from "../Types";

// In development, Vite proxies /api → Express on :3001 (see vite.config.ts).
// In production, frontend and backend share the same origin, so this is empty.
// Override with VITE_API_BASE in .env.local if you deploy them separately.
const API_BASE = import.meta.env.VITE_API_BASE ?? "";

// ─── Response → CitationFormData mapper ──────────────────────────────────────
// Bridges the normalised API response into the exact shape useReferencer expects.

function mapToFormData(data: LookupSuccess): CitationFormData {
  const today = new Date();
  const day = today.getDate().toString();
  const month = today.toLocaleString("en-ZA", { month: "long" });
  const year = today.getFullYear().toString();

  // Access date — backend may pre-fill these for websites; we always have a fallback
  const ext = data as LookupSuccess & {
    dayAccessed?: string;
    monthAccessed?: string;
    yearAccessed?: string;
  };
  const dayAccessed = ext.dayAccessed ?? day;
  const monthAccessed = ext.monthAccessed ?? month;
  const yearAccessed = ext.yearAccessed ?? year;

  switch (data.sourceType) {
    case "Book":
      return {
        type: "Book",
        author: data.authors,
        pageName: data.title,
        year: data.year,
        publisher: data.publisher ?? "",
        city: data.city ?? "",
        isOrg: data.isOrg ?? false,
      };

    case "Journal Article":
      return {
        type: "Journal Article",
        author: data.authors,
        pageName: data.title,
        year: data.year,
        journalName: data.journalName ?? "",
        volume: data.volume ?? "",
        issue: data.issue ?? "",
        pageNumbers: data.pageNumbers ?? "",
        isOrg: false,
      };

    case "YouTube":
      return {
        type: "YouTube",
        author: data.authors,
        pageName: data.title,
        year: data.year,
        url: data.url ?? "",
        dayAccessed,
        monthAccessed,
        yearAccessed,
        isOrg: data.isOrg ?? true,
      };

    case "PDF":
      return {
        type: "PDF",
        author: data.authors,
        pageName: data.title,
        year: data.year,
        publisher: data.publisher ?? "",
        city: data.city ?? "",
        url: data.url ?? "",
        dayAccessed,
        monthAccessed,
        yearAccessed,
        isOrg: data.isOrg ?? false,
      };

    // Website — also the safe fallback
    default:
      return {
        type: "Website",
        author: data.authors,
        pageName: data.title,
        year: data.year,
        url: data.url ?? "",
        dayAccessed,
        monthAccessed,
        yearAccessed,
        isOrg: data.isOrg ?? false,
      };
  }
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

interface UseMagicSearchOptions {
  /** Called when lookup succeeds — updates the form in useReferencer */
  onSuccess: (formData: CitationFormData, detectedType: SourceType) => void;
  /** Called on any error so the window can surface it */
  onError?: (message: string) => void;
}

export function useMagicSearch({ onSuccess, onError }: UseMagicSearchOptions) {
  const [query, setQuery] = useState("");
  const [state, setState] = useState<MagicSearchState>({
    status: "idle",
    detectedKind: null,
    error: null,
  });

  const abortRef = useRef<AbortController | null>(null);

  // ── Input change — run the parser in real-time (no debounce needed, it's sync)

  const handleQueryChange = useCallback((value: string) => {
    setQuery(value);

    if (!value.trim()) {
      setState({ status: "idle", detectedKind: null, error: null });
      return;
    }

    const parsed = parseInput(value);
    setState({
      status: parsed ? "detecting" : "idle",
      detectedKind: parsed?.kind ?? null,
      error: null,
    });
  }, []);

  // ── Submit — fire the API call

  const handleSubmit = useCallback(async () => {
    const parsed = parseInput(query);

    if (!parsed) {
      const msg = "Couldn't detect the input type. Try a full URL, ISBN, DOI, or YouTube link.";
      setState((s) => ({ ...s, status: "error", error: msg }));
      onError?.(msg);
      return;
    }

    // Cancel any in-flight request
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setState({ status: "fetching", detectedKind: parsed.kind, error: null });

    try {
      const url = `${API_BASE}/api/lookup?kind=${parsed.kind}&value=${encodeURIComponent(parsed.normalised)}`;

      let res: Response;
      try {
        res = await fetch(url, { signal: controller.signal });
      } catch (fetchErr) {
        if ((fetchErr as Error).name === "AbortError") return;
        // fetch() itself throwing means the server is unreachable
        const msg =
          "Cannot reach the API server. Make sure Express is running on port 3001 (npm run dev).";
        setState({ status: "error", detectedKind: parsed.kind, error: msg });
        onError?.(msg);
        return;
      }

      if (!res.ok && res.status !== 422) {
        const msg = `Server error (${res.status}). Check the Express terminal for details.`;
        setState({ status: "error", detectedKind: parsed.kind, error: msg });
        onError?.(msg);
        return;
      }

      const data: LookupResponse = await res.json();

      if (!data.ok) {
        const msg = data.message ?? "Lookup failed.";
        setState({ status: "error", detectedKind: parsed.kind, error: msg });
        onError?.(msg);
        return;
      }

      const formData = mapToFormData(data);
      setState({ status: "done", detectedKind: parsed.kind, error: null });
      onSuccess(formData, data.sourceType);
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
      // Anything unexpected — JSON parse failure, etc.
      const msg = `Unexpected error: ${(err as Error).message}`;
      setState({ status: "error", detectedKind: parsed.kind, error: msg });
      onError?.(msg);
    }
  }, [query, onSuccess, onError]);

  const handleClear = useCallback(() => {
    abortRef.current?.abort();
    setQuery("");
    setState({ status: "idle", detectedKind: null, error: null });
  }, []);

  // ── Derived display values

  const badge = state.detectedKind
    ? { label: KIND_LABELS[state.detectedKind], icon: KIND_ICONS[state.detectedKind] }
    : null;

  return {
    query,
    state,
    badge,
    handleQueryChange,
    handleSubmit,
    handleClear,
  };
}