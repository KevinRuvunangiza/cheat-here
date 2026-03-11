// Public API for the Referencer tool.
// Import from here — never from internal paths.
export { default as ReferencerWindow } from "./components/ReferencerWindow";
export { default as MagicSearchBar } from "./components/MagicSearchBar";
export { generateCitation, AVAILABLE_STYLES } from "./engine/CitationEngine";
export { useReferencer } from "./hooks/useReferencer";
export { useMagicSearch } from "./hooks/useMagicSearch";
export { parseInput, KIND_LABELS, KIND_ICONS } from "./lib/inputParser";
export type {
  CitationFormData,
  GeneratedCitation,
  SourceType,
  StyleKey,
  CitationStyle,
} from "./Types";
export type {
  LookupResponse,
  LookupSuccess,
  LookupError,
  ParsedInput,
  InputKind,
  MagicSearchState,
} from "./lib/magicSearch.types";