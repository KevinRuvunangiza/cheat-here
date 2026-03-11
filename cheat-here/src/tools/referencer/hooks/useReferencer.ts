import { useState, useCallback } from "react";
import type { CitationFormData, GeneratedCitation, SourceType, StyleKey } from "../Types";
import { generateCitation } from "../engine/CitationEngine";
import { SOURCE_TYPES } from "../config/Sourcetypes";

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
  const [selectedStyle, setSelectedStyle] = useState<StyleKey>(DEFAULT_STYLE);
  const [selectedType, setSelectedType] = useState<SourceType>(DEFAULT_SOURCE_TYPE);
  const [formData, setFormData] = useState<CitationFormData>(buildEmptyForm(DEFAULT_SOURCE_TYPE));
  const [citations, setCitations] = useState<GeneratedCitation[]>([]);
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);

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

  const handleGenerate = useCallback(() => {
    setError(null);
    const result = generateCitation(selectedStyle, selectedType, formData);
    if (!result) {
      setError("Please fill in all required fields (Author, Year, Title).");
      return;
    }
    setCitations((prev) => [result, ...prev]);
    setIsFormVisible(false);
  }, [selectedStyle, selectedType, formData]);

  const handleDelete = useCallback((id: number) => {
    setCitations((prev) => prev.filter((c) => c.id !== id));
  }, []);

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
      setCopiedId(citation.id * -1); // Negative id = inline copied
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setError("Clipboard access denied.");
    }
  }, []);

  const handleCopyAll = useCallback(async () => {
    if (citations.length === 0) return;

    // Sort alphabetically by plainText (first author surname sorts naturally)
    const sorted = [...citations].sort((a, b) =>
      a.plainText.localeCompare(b.plainText, "en", { sensitivity: "base" })
    );

    const combined = sorted.map((c) => c.plainText).join("\n\n");

    try {
      await navigator.clipboard.writeText(combined);
      setCopiedId(-999); // Sentinel value — "copy all" state
      setTimeout(() => setCopiedId(null), 2500);
    } catch {
      setError("Clipboard access denied.");
    }
  }, [citations]);
  // Called by useMagicSearch on success. Pre-fills the form + opens it.

  const handleMagicResult = useCallback(
    (prefill: CitationFormData, detectedType: SourceType) => {
      setSelectedType(detectedType);
      setFormData(prefill);
      setIsFormVisible(true); // Open form so user can review/edit before generating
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