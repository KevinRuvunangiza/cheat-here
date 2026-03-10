// Public API for the Referencer tool.
// Import from here — never from internal paths.
export { default as ReferencerWindow } from "./components/ReferencerWindow";
export { generateCitation, AVAILABLE_STYLES } from "./engine/CitationEngine";
export { useReferencer } from "./hooks/useReferencer";
export type {
  CitationFormData,
  GeneratedCitation,
  SourceType,
  StyleKey,
  CitationStyle,
} from "./Types";