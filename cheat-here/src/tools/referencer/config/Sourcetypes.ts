import type { SourceType, SourceTypeConfig } from "../Types";

// ─── Reusable Field Presets ───────────────────────────────────────────────────

const BASE_FIELDS = [
  {
    key: "author",
    label: "Author(s)",
    placeholder: "e.g. John Smith; Jane Doe",
    required: true,
  },
  {
    key: "year",
    label: "Year",
    placeholder: "e.g. 2023",
    required: true,
  },
  {
    key: "pageName",
    label: "Title / Page Name",
    placeholder: "e.g. Introduction to Machine Learning",
    required: true,
  },
  {
    key: "isOrg",
    label: "Author is an organisation",
    placeholder: "",
    type: "checkbox" as const,
  },
];

const URL_FIELD = {
  key: "url",
  label: "URL",
  placeholder: "https://example.com/page",
  required: true,
};

const ACCESS_DATE_FIELD = {
  key: "accessDate",
  label: "Date Accessed",
  placeholder: "",
  type: "date-parts" as const,
  required: true,
};

const PUBLISHER_FIELDS = [
  {
    key: "city",
    label: "City of Publication",
    placeholder: "e.g. Cape Town",
    required: true,
  },
  {
    key: "publisher",
    label: "Publisher",
    placeholder: "e.g. Pearson",
    required: true,
  },
];

// ─── Source Type Configs ──────────────────────────────────────────────────────

export const SOURCE_TYPE_CONFIGS: Record<SourceType, SourceTypeConfig> = {
  Website: {
    label: "Website",
    icon: "🌐",
    fields: [...BASE_FIELDS, URL_FIELD, ACCESS_DATE_FIELD],
  },
  Book: {
    label: "Book",
    icon: "📘",
    fields: [...BASE_FIELDS, ...PUBLISHER_FIELDS],
  },
  PDF: {
    label: "PDF Document",
    icon: "📄",
    fields: [...BASE_FIELDS, ...PUBLISHER_FIELDS, URL_FIELD, ACCESS_DATE_FIELD],
  },
  YouTube: {
    label: "YouTube Video",
    icon: "📺",
    fields: [...BASE_FIELDS, URL_FIELD, ACCESS_DATE_FIELD],
  },
  "Journal Article": {
    label: "Journal Article",
    icon: "📰",
    fields: [
      ...BASE_FIELDS,
      {
        key: "journalName",
        label: "Journal Name",
        placeholder: "e.g. Nature Communications",
        required: true,
      },
      {
        key: "volume",
        label: "Volume",
        placeholder: "e.g. 12",
        required: true,
      },
      {
        key: "issue",
        label: "Issue",
        placeholder: "e.g. 3",
        required: true,
      },
      {
        key: "pageNumbers",
        label: "Page Numbers",
        placeholder: "e.g. 45-67",
        required: true,
      },
    ],
  },
};

export const SOURCE_TYPES = Object.keys(SOURCE_TYPE_CONFIGS) as SourceType[];