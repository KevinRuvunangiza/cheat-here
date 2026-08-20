import { useState, useEffect, useCallback, useRef } from "react";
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

  // ── TRACKING: last generated ref ─────────────────────────────────────────
  //
  // WHY useRef + useEffect instead of calling trackEvent inside setCitations:
  //
  // React's state updater function (the callback form of setCitations) runs
  // synchronously during the commit phase. Firing side-effects like
  // posthog.capture() inside it is incorrect because:
  //   1. React StrictMode double-invokes updaters in dev, doubling every event.
  //   2. It couples analytics to the render cycle — if React batches or retries
  //      the update, the event fires multiple times.
  //
  // The clean pattern is:
  //   • handleGenerate stores a "pending event" in a ref
  //   • A useEffect observes citations.length (the committed state) and
  //     flushes the pending event exactly once after the state has settled
  //
  // This is the same pattern React docs recommend for "run once after state
  // update" scenarios and is safe under StrictMode.

  // Stores the metadata for the event we want to fire after the next generate.
  // null means nothing is pending.
  const pendingTrackRef = useRef<{
    style:        StyleKey;
    source_type:  SourceType;
    is_logged_in: boolean;
    ref_count:    number;
  } | null>(null);

  // Flush pending analytics after citations state has committed
  useEffect(() => {
    if (!pendingTrackRef.current) return;

    const pending = pendingTrackRef.current;
    pendingTrackRef.current = null; // consume immediately — do not fire again

    trackEvent("Reference_Generated", pending);

    // Nudge: show modal on exactly the 2nd reference for unauthenticated users.
    // Checked here (not in handleGenerate) so we read the committed count, not
    // an optimistic value from inside the updater function.
    if (!pending.is_logged_in && pending.ref_count === 2) {
      trackEvent("Nudge_Modal_Shown", { trigger: "second_reference" });
      setShowNudge(true);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [citations.length]); // only re-run when the list grows or shrinks

  // ── Handlers ──────────────────────────────────────────────────────────────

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

    // Stage the tracking payload BEFORE updating state.
    // The useEffect above will read it after React commits the new citations array.
    pendingTrackRef.current = {
      style:        selectedStyle,
      source_type:  selectedType,
      is_logged_in: !!user,
      ref_count:    0, // will be overwritten with the real count below
    };

    setCitations((prev) => {
      const next = [result, ...prev];
      // Update the pending ref with the accurate post-update count.
      // This is safe inside the updater — we're only mutating a ref, not
      // triggering any state or side-effects.
      if (pendingTrackRef.current) {
        pendingTrackRef.current.ref_count = next.length;
      }
      return next;
    });

    setIsFormVisible(false);
  }, [selectedStyle, selectedType, formData, user]);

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

  const loadCitationsFromList = useCallback((persisted: {
    type: string; icon: string; html: string;
    plainText: string; inlineCitation: string;
  }[]) => {
    const baseTime = Date.now() * 1000;
    const loaded: GeneratedCitation[] = persisted.map((c, i) => ({
      id:             baseTime + i,
      type:           c.type as SourceType,
      icon:           c.icon,
      html:           c.html,
      plainText:      c.plainText,
      inlineCitation: c.inlineCitation,
      meta: {
        type: c.type as SourceType, author: "", year: "", pageName: "", isOrg: false,
      } as CitationFormData,
    }));
    setCitations(loaded);
  }, []);

  const clearCitations = useCallback(() => setCitations([]), []);

  const toggleForm = useCallback(() => {
    setIsFormVisible((p) => !p);
    setError(null);
  }, []);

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