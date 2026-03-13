import { useState, useCallback } from "react";
import type { CitationFormData, GeneratedCitation, SourceType, StyleKey } from "../Types";
import { generateCitation } from "../engine/CitationEngine";
import { SOURCE_TYPES } from "../config/Sourcetypes";
import { useAuth } from "../../../context/AuthContext";
import { useTracking } from "../../../hooks/useTracking";

const DEFAULT_STYLE: StyleKey    = "IIE_HARVARD";
const DEFAULT_SOURCE: SourceType = "Website";

function buildEmptyForm(type: SourceType): CitationFormData {
  const base = { author: "", year: "", pageName: "", isOrg: false, type };
  switch (type) {
    case "Website":         return { ...base, type: "Website",         url: "", dayAccessed: "", monthAccessed: "", yearAccessed: "" };
    case "Book":            return { ...base, type: "Book",            city: "", publisher: "" };
    case "PDF":             return { ...base, type: "PDF",             city: "", publisher: "", url: "", dayAccessed: "", monthAccessed: "", yearAccessed: "" };
    case "YouTube":         return { ...base, type: "YouTube",         url: "", dayAccessed: "", monthAccessed: "", yearAccessed: "" };
    case "Journal Article": return { ...base, type: "Journal Article", journalName: "", volume: "", issue: "", pageNumbers: "" };
    default: { const _x: never = type; throw new Error(`Unhandled: ${_x}`); }
  }
}

export function useReferencer() {
  const { user } = useAuth();
  const { trackEvent } = useTracking();

  const [selectedStyle,  setSelectedStyle]  = useState<StyleKey>(DEFAULT_STYLE);
  const [selectedType,   setSelectedType]   = useState<SourceType>(DEFAULT_SOURCE);
  const [formData,       setFormData]       = useState<CitationFormData>(buildEmptyForm(DEFAULT_SOURCE));
  const [citations,      setCitations]      = useState<GeneratedCitation[]>([]);
  const [isFormVisible,  setIsFormVisible]  = useState(false);
  const [error,          setError]          = useState<string | null>(null);
  const [copiedId,       setCopiedId]       = useState<number | null>(null);
  const [showNudge,      setShowNudge]      = useState(false);

  // ── Handlers ────────────────────────────────────────────────────────────

  const handleTypeChange = useCallback((type: SourceType) => {
    setSelectedType(type);
    setFormData(buildEmptyForm(type));
    setError(null);
  }, []);

  const handleFieldChange = useCallback((key: string, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  }, []);

  const handleGenerate = useCallback(() => {
    setError(null);
    const result = generateCitation(selectedStyle, selectedType, formData);
    if (!result) {
      setError("Please fill in all required fields (Author, Year, Title).");
      return;
    }

    setCitations((prev) => {
      const next = [result, ...prev];

      trackEvent("Reference_Generated", {
        style:        selectedStyle,
        source_type:  selectedType,
        is_logged_in: !!user,
        ref_count:    next.length,
      });

      // Nudge guest users on their 2nd reference
      if (!user && next.length === 2) {
        trackEvent("Nudge_Modal_Shown", { trigger: "second_reference" });
        setShowNudge(true);
      }

      return next;
    });

    setIsFormVisible(false);
  }, [selectedStyle, selectedType, formData, user, trackEvent]);

  const dismissNudge = useCallback(() => setShowNudge(false), []);

  const handleDelete = useCallback((id: number) => {
    const citation = citations.find((c) => c.id === id);
    setCitations((prev) => prev.filter((c) => c.id !== id));
    if (citation) trackEvent("Reference_Deleted", { source_type: citation.type });
  }, [citations, trackEvent]);

  const handleCopy = useCallback(async (citation: GeneratedCitation) => {
    try {
      await navigator.clipboard.writeText(citation.plainText);
      setCopiedId(citation.id);
      setTimeout(() => setCopiedId(null), 2000);
      trackEvent("Reference_Copied", { mode: "full" });
    } catch { setError("Clipboard access denied."); }
  }, [trackEvent]);

  const handleCopyInline = useCallback(async (citation: GeneratedCitation) => {
    try {
      await navigator.clipboard.writeText(citation.inlineCitation);
      setCopiedId(citation.id * -1);
      setTimeout(() => setCopiedId(null), 2000);
      trackEvent("Reference_Copied", { mode: "inline" });
    } catch { setError("Clipboard access denied."); }
  }, [trackEvent]);

  const handleCopyAll = useCallback(async () => {
    if (!citations.length) return;
    const sorted   = [...citations].sort((a, b) => a.plainText.localeCompare(b.plainText, "en", { sensitivity: "base" }));
    const combined = sorted.map((c) => c.plainText).join("\n\n");
    try {
      await navigator.clipboard.writeText(combined);
      setCopiedId(-999);
      setTimeout(() => setCopiedId(null), 2500);
      trackEvent("Reference_Copied", { mode: "all" });
    } catch { setError("Clipboard access denied."); }
  }, [citations, trackEvent]);

  const handleMagicResult = useCallback((prefill: CitationFormData, detectedType: SourceType) => {
    setSelectedType(detectedType);
    setFormData(prefill);
    setIsFormVisible(true);
    setError(null);
  }, []);

  const loadCitationsFromList = useCallback((persisted: { type: string; icon: string; html: string; plainText: string; inlineCitation: string }[]) => {
    const loaded: GeneratedCitation[] = persisted.map((c, i) => ({
      id:             Date.now() + i,
      type:           c.type as SourceType,
      icon:           c.icon,
      html:           c.html,
      plainText:      c.plainText,
      inlineCitation: c.inlineCitation,
      meta:           { type: c.type as SourceType, author: "", year: "", pageName: "", isOrg: false } as CitationFormData,
    }));
    setCitations(loaded);
  }, []);

  const clearCitations = useCallback(() => setCitations([]), []);

  const toggleForm = useCallback(() => { setIsFormVisible((p) => !p); setError(null); }, []);

  return {
    selectedStyle, selectedType, formData, citations,
    isFormVisible, error, copiedId, showNudge,
    isLoggedIn: !!user,
    sourceTypes: SOURCE_TYPES,
    setSelectedStyle, setError,
    handleTypeChange, handleFieldChange, handleGenerate,
    handleDelete, handleCopy, handleCopyInline, handleCopyAll,
    handleMagicResult, loadCitationsFromList, clearCitations,
    toggleForm, dismissNudge,
  };
}