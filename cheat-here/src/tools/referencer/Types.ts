// ─── Base ─────────────────────────────────────────────────────────────────────

export interface BaseCitationData {
  author: string;
  year: string;
  pageName: string; // Title of the work
  isOrg?: boolean;  // Is the author an organisation?
}

// ─── Source-Specific Extensions ───────────────────────────────────────────────

export interface WebsiteData extends BaseCitationData {
  type: "Website";
  url: string;
  dayAccessed: string;
  monthAccessed: string;
  yearAccessed: string;
}

export interface BookData extends BaseCitationData {
  type: "Book";
  city: string;
  publisher: string;
}

export interface PDFData extends BaseCitationData {
  type: "PDF";
  city: string;
  publisher: string;
  url: string;
  dayAccessed: string;
  monthAccessed: string;
  yearAccessed: string;
}

export interface YouTubeData extends BaseCitationData {
  type: "YouTube";
  url: string;
  dayAccessed: string;
  monthAccessed: string;
  yearAccessed: string;
}

export interface JournalArticleData extends BaseCitationData {
  type: "Journal Article";
  journalName: string;
  volume: string;
  issue: string;
  pageNumbers: string;
}

// ─── Discriminated Union ──────────────────────────────────────────────────────

export type CitationFormData =
  | WebsiteData
  | BookData
  | PDFData
  | YouTubeData
  | JournalArticleData;

export type SourceType = CitationFormData["type"];

// ─── Engine Output ────────────────────────────────────────────────────────────

export interface GeneratedCitation {
  id: number;
  dbId?: string;         // Supabase uuid — present only for saved (logged-in) citations
  type: SourceType;
  icon: string;
  html: string;          // Rich text with <i> tags for display
  plainText: string;     // Stripped version for clipboard
  inlineCitation: string;
  meta: CitationFormData; // Raw input preserved for editing
}

// ─── Strategy Pattern Interfaces ─────────────────────────────────────────────

export interface CitationStyle {
  name: string;
  generate: (type: SourceType, formData: CitationFormData) => GeneratedCitation | null;
}

export type StyleKey = "IIE_HARVARD" | "APA" | "MLA" | "CHICAGO";

// ─── Form Field Definitions ───────────────────────────────────────────────────

export interface FieldDefinition {
  key: string;
  label: string;
  placeholder: string;
  type?: "text" | "checkbox" | "date-parts"; // date-parts renders day/month/year trio
  required?: boolean;
}

export interface SourceTypeConfig {
  label: string;
  icon: string;
  fields: FieldDefinition[];
}