import type { CitationStyle, CitationFormData, GeneratedCitation, SourceType, StyleKey } from "../Types";
import { iieHarvardStyle } from "../styles/IieHarvard";

// ─── Style Registry ───────────────────────────────────────────────────────────
// To add a new style: import it and add it here. Nothing else changes.

const STYLE_REGISTRY: Partial<Record<StyleKey, CitationStyle>> = {
  IIE_HARVARD: iieHarvardStyle,
  // APA:     apaStyle,        ← drop in when ready
  // MLA:     mlaStyle,        ← drop in when ready
  // CHICAGO: chicagoStyle,    ← drop in when ready
};

export const AVAILABLE_STYLES = Object.entries(STYLE_REGISTRY).map(([key, style]) => ({
  key: key as StyleKey,
  name: style.name,
}));

// ─── Engine Entry Point ───────────────────────────────────────────────────────

export function generateCitation(
  styleKey: StyleKey,
  type: SourceType,
  formData: CitationFormData
): GeneratedCitation | null {
  const style = STYLE_REGISTRY[styleKey];
  if (!style) {
    console.warn(`[citationEngine] Unknown style key: "${styleKey}"`);
    return null;
  }
  return style.generate(type, formData);
}