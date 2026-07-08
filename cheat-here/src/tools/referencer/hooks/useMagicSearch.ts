import { useState, useCallback, useRef, useEffect } from "react";
import { parseInput, KIND_LABELS, KIND_ICONS } from "../lib/inputParser";
import type {
  LookupResponse,
  LookupSuccess,
  SearchResponse,
  BookSearchResult,
  MagicSearchState,
  InputKind,
} from "../lib/magicSearch.types";
import type { CitationFormData, SourceType } from "../Types";

const API_BASE = import.meta.env.VITE_API_BASE ?? "";

// ─── Response → CitationFormData mapper ──────────────────────────────────────

function mapToFormData(data: LookupSuccess): CitationFormData {
  const today = new Date();
  const day = today.getDate().toString();
  const month = today.toLocaleString("en-ZA", { month: "long" });
  const year = today.getFullYear().toString();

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
  onSuccess: (formData: CitationFormData, detectedType: SourceType) => void;
  onError?: (message: string) => void;
}

export function useMagicSearch({ onSuccess, onError }: UseMagicSearchOptions) {
  const [query, setQuery] = useState("");
  const [state, setState] = useState<MagicSearchState>({
    status: "idle",
    detectedKind: null,
    error: null,
    searchResults: [],
  });

  const abortRef = useRef<AbortController | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const runBookSearch = useCallback(async (title: string) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setState((s) => ({ ...s, status: "searching", searchResults: [], error: null }));

    try {
      const url = `${API_BASE}/api/search?title=${encodeURIComponent(title)}`;
      const res = await fetch(url, { signal: controller.signal });
      const data: SearchResponse = await res.json();

      if (!data.ok) {
        setState((s) => ({ ...s, status: "error", error: data.message, searchResults: [] }));
        return;
      }

      setState((s) => ({ ...s, status: "results", searchResults: data.results, error: null }));
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
      setState((s) => ({
        ...s,
        status: "error",
        error: "Cannot reach the API server. Make sure Express is running (npm run dev).",
        searchResults: [],
      }));
    }
  }, []);

  const handleQueryChange = useCallback(
    (value: string) => {
      setQuery(value);

      if (debounceRef.current) clearTimeout(debounceRef.current);

      if (!value.trim()) {
        abortRef.current?.abort();
        setState({ status: "idle", detectedKind: null, error: null, searchResults: [] });
        return;
      }

      const parsed = parseInput(value);
      if (!parsed) {
        setState({ status: "idle", detectedKind: null, error: null, searchResults: [] });
        return;
      }

      if (parsed.kind === "book_search") {
        setState((s) => ({ ...s, status: "detecting", detectedKind: "book_search", error: null }));
      } else {
        setState({
          status: "detecting",
          detectedKind: parsed.kind,
          error: null,
          searchResults: [],
        });
      }
    },
    []
  );

  const handleConfirmSearch = useCallback(async () => {
    const parsed = parseInput(query);
    if (!parsed || parsed.kind !== "book_search") return;

    await runBookSearch(parsed.normalised);
  }, [query, runBookSearch]);

  const handleSubmit = useCallback(async () => {
    const parsed = parseInput(query);
    if (!parsed || parsed.kind === "book_search") return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setState((s) => ({ ...s, status: "fetching", detectedKind: parsed.kind, error: null }));

    try {
      const url = `${API_BASE}/api/lookup?kind=${parsed.kind}&value=${encodeURIComponent(parsed.normalised)}`;

      let res: Response;
      try {
        res = await fetch(url, { signal: controller.signal });
      } catch (fetchErr) {
        if ((fetchErr as Error).name === "AbortError") return;
        const msg = "Cannot reach the API server. Make sure Express is running (npm run dev).";
        setState((s) => ({ ...s, status: "error", error: msg }));
        onError?.(msg);
        return;
      }

      if (!res.ok && res.status !== 422) {
        const msg = `Server error (${res.status}). Check the Express terminal for details.`;
        setState((s) => ({ ...s, status: "error", error: msg }));
        onError?.(msg);
        return;
      }

      const data: LookupResponse = await res.json();

      if (!data.ok) {
        const msg = data.message ?? "Lookup failed.";
        setState((s) => ({ ...s, status: "error", error: msg }));
        onError?.(msg);
        return;
      }

      const formData = mapToFormData(data);
      setState((s) => ({ ...s, status: "done", error: null }));
      onSuccess(formData, data.sourceType);
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
      const msg = `Unexpected error: ${(err as Error).message}`;
      setState((s) => ({ ...s, status: "error", error: msg }));
      onError?.(msg);
    }
  }, [query, onSuccess, onError]);

  const handlePickResult = useCallback(
    async (result: BookSearchResult) => {
      if (result.isbn) {
        setState((s) => ({ ...s, status: "fetching", searchResults: [] }));

        abortRef.current?.abort();
        const controller = new AbortController();
        abortRef.current = controller;

        try {
          const url = `${API_BASE}/api/lookup?kind=isbn&value=${encodeURIComponent(result.isbn)}`;
          const res = await fetch(url, { signal: controller.signal });
          const data: LookupResponse = await res.json();

          if (data.ok) {
            setState((s) => ({ ...s, status: "done", error: null }));
            onSuccess(mapToFormData(data), "Book");
            return;
          }
        } catch (err) {
          if ((err as Error).name === "AbortError") return;
        }
      }

      // Fallback: use what search gave us directly
      const formData: CitationFormData = {
        type: "Book",
        author: result.authors,
        pageName: result.title,
        year: result.year,
        publisher: result.publisher,
        city: "",
        isOrg: false,
      };

      setState((s) => ({ ...s, status: "done", searchResults: [] }));
      onSuccess(formData, "Book");
    },
    [onSuccess]
  );

  const handleClear = useCallback(() => {
    abortRef.current?.abort();
    if (debounceRef.current) clearTimeout(debounceRef.current);
    setQuery("");
    setState({ status: "idle", detectedKind: null, error: null, searchResults: [] });
  }, []);

  const badge = state.detectedKind
    ? { label: KIND_LABELS[state.detectedKind], icon: KIND_ICONS[state.detectedKind] }
    : null;

  return {
    query,
    state,
    badge,
    handleQueryChange,
    handleConfirmSearch,
    handleSubmit,
    handlePickResult,
    handleClear,
  };
}