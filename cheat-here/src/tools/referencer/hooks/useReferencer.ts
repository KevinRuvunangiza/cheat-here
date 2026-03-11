import { useState, useCallback, useEffect, useRef } from "react";
import type { CitationFormData, GeneratedCitation, SourceType, StyleKey } from "../Types";
import { generateCitation } from "../engine/CitationEngine";
import { SOURCE_TYPES } from "../config/Sourcetypes";
import { useAuth } from "../../../context/AuthContext";
import { saveCitation, loadCitations, deleteCitation } from "../../../lib/citation";

// ─── Initial State ────────────────────────────────────────────────────────────

const DEFAULT_STYLE: StyleKey = "IIE_HARVARD";
const DEFAULT_SOURCE_TYPE: SourceType = "Website";

function buildEmptyForm(type: SourceType): CitationFormData {
  const base = { author: "", year: "", pageName: "", isOrg: false, type };

  switch (type) {
    case "Website":
      return { ...base, type: "Website", url: "", dayAccessed: "", monthAccessed: "", yearAccessed: "" };
    case "Book":
      return { ...base, type: "Book", city: "", publisher: "" };
    case "PDF":
      return { ...base, type: "PDF", city: "", publisher: "", url: "", dayAccessed: "", monthAccessed: "", yearAccessed: "" };
    case "YouTube":
      return { ...base, type: "YouTube", url: "", dayAccessed: "", monthAccessed: "", yearAccessed: "" };
    case "Journal Article":
      return { ...base, type: "Journal Article", journalName: "", volume: "", issue: "", pageNumbers: "" };
    default: {
      const _exhaustive: never = type;
      throw new Error(`Unhandled source type: ${_exhaustive}`);
    }
  }
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useReferencer() {
  const { user } = useAuth();

  const [selectedStyle,  setSelectedStyle]  = useState<StyleKey>(DEFAULT_STYLE);
  const [selectedType,   setSelectedType]   = useState<SourceType>(DEFAULT_SOURCE_TYPE);
  const [formData,       setFormData]       = useState<CitationFormData>(buildEmptyForm(DEFAULT_SOURCE_TYPE));
  const [citations,      setCitations]      = useState<GeneratedCitation[]>([]);
  const [isFormVisible,  setIsFormVisible]  = useState(false);
  const [error,          setError]          = useState<string | null>(null);
  const [copiedId,       setCopiedId]       = useState<number | null>(null);
  const [isSyncing,      setIsSyncing]      = useState(false);

  // Track the previous user id so we know when auth actually changes
  const prevUserIdRef = useRef<string | null | undefined>(undefined);

  // ── Load citations from DB whenever the user changes ─────────────────────

  useEffect(() => {
    const prevId = prevUserIdRef.current;
    const currId = user?.id ?? null;

    // Skip the very first render cycle before auth has resolved (undefined → null/id)
    if (prevId === undefined) {
      prevUserIdRef.current = currId;
      return;
    }

    // Same user — nothing to do
    if (prevId === currId) return;

    prevUserIdRef.current = currId;

    if (currId) {
      // User just signed in — load their saved citations
      setIsSyncing(true);
      loadCitations(currId).then((loaded) => {
        setCitations(loaded);
        setIsSyncing(false);
      });
    } else {
      // User just signed out — clear citations
      setCitations([]);
    }
  }, [user]);

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleTypeChange = useCallback((type: SourceType) => {
    setSelectedType(type);
    setFormData(buildEmptyForm(type));
    setError(null);
  }, []);

  const handleFieldChange = useCallback(
    (key: string, value: string | boolean) => {
      setFormData((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const handleGenerate = useCallback(async () => {
    setError(null);
    const result = generateCitation(selectedStyle, selectedType, formData);
    if (!result) {
      setError("Please fill in all required fields (Author, Year, Title).");
      return;
    }

    // Optimistically add to local state immediately
    setCitations((prev) => [result, ...prev]);
    setIsFormVisible(false);

    // Persist to DB if logged in (fire-and-forget, silent on error)
    if (user) {
      const dbId = await saveCitation(user.id, result, selectedStyle);
      if (dbId) {
        // Attach the DB uuid so we can delete it later
        setCitations((prev) =>
          prev.map((c) => (c.id === result.id ? { ...c, dbId } : c))
        );
      }
    }
  }, [selectedStyle, selectedType, formData, user]);

  const handleDelete = useCallback(async (id: number) => {
    // Find the citation before removing it (we need dbId for DB delete)
    const citation = citations.find((c) => c.id === id);

    // Optimistic local remove
    setCitations((prev) => prev.filter((c) => c.id !== id));

    // Delete from DB if it has a dbId
    if (citation?.dbId) {
      await deleteCitation(citation.dbId);
    }
  }, [citations]);

  const handleCopy = useCallback(async (citation: GeneratedCitation) => {
    try {
      await navigator.clipboard.writeText(citation.plainText);
      setCopiedId(citation.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setError("Clipboard access denied.");
    }
  }, []);

  const handleCopyInline = useCallback(async (citation: GeneratedCitation) => {
    try {
      await navigator.clipboard.writeText(citation.inlineCitation);
      setCopiedId(citation.id * -1);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setError("Clipboard access denied.");
    }
  }, []);

  const handleCopyAll = useCallback(async () => {
    if (citations.length === 0) return;

    const sorted = [...citations].sort((a, b) =>
      a.plainText.localeCompare(b.plainText, "en", { sensitivity: "base" })
    );
    const combined = sorted.map((c) => c.plainText).join("\n\n");

    try {
      await navigator.clipboard.writeText(combined);
      setCopiedId(-999);
      setTimeout(() => setCopiedId(null), 2500);
    } catch {
      setError("Clipboard access denied.");
    }
  }, [citations]);

  const handleMagicResult = useCallback(
    (prefill: CitationFormData, detectedType: SourceType) => {
      setSelectedType(detectedType);
      setFormData(prefill);
      setIsFormVisible(true);
      setError(null);
    },
    []
  );

  const toggleForm = useCallback(() => {
    setIsFormVisible((p) => !p);
    setError(null);
  }, []);

  return {
    // State
    selectedStyle,
    selectedType,
    formData,
    citations,
    isFormVisible,
    error,
    copiedId,
    isSyncing,
    isLoggedIn: !!user,
    // Derived
    sourceTypes: SOURCE_TYPES,
    // Actions
    setSelectedStyle,
    setError,
    handleTypeChange,
    handleFieldChange,
    handleGenerate,
    handleDelete,
    handleCopy,
    handleCopyInline,
    handleCopyAll,
    handleMagicResult,
    toggleForm,
  };
}