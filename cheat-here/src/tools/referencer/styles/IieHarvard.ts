import type {
    CitationStyle,
    CitationFormData,
    GeneratedCitation,
    SourceType,
    WebsiteData,
    BookData,
    PDFData,
    YouTubeData,
    JournalArticleData,
} from "../../referencer/Types";

// ─── Author Formatters ────────────────────────────────────────────────────────

function formatFullAuthors(
  authorRaw: string,
  isOrg: boolean,
  type: SourceType
): string {
  if (!authorRaw) return "";
  // Orgs and these types are used verbatim
  if (isOrg || type === "PDF" || type === "YouTube" || type === "Journal Article")
    return authorRaw;

  const authors = authorRaw
    .split(";")
    .map((a) => {
      const parts = a.trim().split(" ").filter(Boolean);
      if (parts.length === 0) return "";
      if (parts.length === 1) return parts[0];
      const lastName = parts.pop()!;
      const initials = parts.map((n) => n.charAt(0).toUpperCase()).join(".") + ".";
      return `${lastName}, ${initials}`;
    })
    .filter(Boolean);

  if (authors.length === 0) return "";
  if (authors.length === 1) return authors[0];
  if (authors.length === 2) return `${authors[0]} and ${authors[1]}`;
  return authors.slice(0, -1).join(", ") + ` and ${authors.at(-1)}`;
}

function formatInlineAuthors(authorRaw: string, isOrg: boolean): string {
  if (!authorRaw) return "N/A";
  if (isOrg) return authorRaw;

  const surnames = authorRaw
    .split(";")
    .map((a) => {
      const parts = a.trim().split(" ").filter(Boolean);
      return parts.at(-1) ?? "";
    })
    .filter(Boolean);

  if (surnames.length === 0) return "N/A";
  if (surnames.length === 1) return surnames[0];
  if (surnames.length === 2) return `${surnames[0]} and ${surnames[1]}`;
  if (surnames.length === 3)
    return `${surnames[0]}, ${surnames[1]} and ${surnames[2]}`;
  return `${surnames[0]} et al.`;
}

// ─── Strip HTML helper ────────────────────────────────────────────────────────

function toPlainText(html: string): string {
  return html
    .replace(/<[^>]+>/g, "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

// ─── Per-type formatters ──────────────────────────────────────────────────────

function formatWebsite(f: WebsiteData): Pick<GeneratedCitation, "icon" | "html" | "inlineCitation"> {
  const authors = formatFullAuthors(f.author, f.isOrg ?? false, "Website");
  return {
    icon: "🌐",
    html: `${authors}, ${f.year}. <i>${f.pageName}</i>. [online] Available at: &lt;${f.url}&gt; [Accessed ${f.dayAccessed} ${f.monthAccessed} ${f.yearAccessed}].`,
    inlineCitation: `(${formatInlineAuthors(f.author, f.isOrg ?? false)}, ${f.year})`,
  };
}

function formatBook(f: BookData): Pick<GeneratedCitation, "icon" | "html" | "inlineCitation"> {
  const authors = formatFullAuthors(f.author, f.isOrg ?? false, "Book");
  return {
    icon: "📘",
    html: `${authors}, ${f.year}. <i>${f.pageName}</i>. ${f.city}: ${f.publisher}.`,
    inlineCitation: `(${formatInlineAuthors(f.author, f.isOrg ?? false)}, ${f.year})`,
  };
}

function formatPDF(f: PDFData): Pick<GeneratedCitation, "icon" | "html" | "inlineCitation"> {
  const authors = formatFullAuthors(f.author, f.isOrg ?? false, "PDF");
  return {
    icon: "📄",
    html: `${authors}, ${f.year}. <i>${f.pageName}</i>. [pdf] ${f.city}: ${f.publisher}. Available at: &lt;${f.url}&gt; [Accessed ${f.dayAccessed} ${f.monthAccessed} ${f.yearAccessed}].`,
    inlineCitation: `(${formatInlineAuthors(f.author, f.isOrg ?? false)}, ${f.year})`,
  };
}

function formatYouTube(f: YouTubeData): Pick<GeneratedCitation, "icon" | "html" | "inlineCitation"> {
  const authors = formatFullAuthors(f.author, f.isOrg ?? false, "YouTube");
  return {
    icon: "📺",
    html: `${authors}, ${f.year}. <i>${f.pageName}</i>. [video online] Available at: &lt;${f.url}&gt; [Accessed ${f.dayAccessed} ${f.monthAccessed} ${f.yearAccessed}].`,
    inlineCitation: `(${formatInlineAuthors(f.author, f.isOrg ?? false)}, ${f.year})`,
  };
}

function formatJournalArticle(f: JournalArticleData): Pick<GeneratedCitation, "icon" | "html" | "inlineCitation"> {
  const authors = formatFullAuthors(f.author, f.isOrg ?? false, "Journal Article");
  return {
    icon: "📰",
    html: `${authors}, ${f.year}. ${f.pageName}. <i>${f.journalName}</i>, ${f.volume}(${f.issue}), pp.${f.pageNumbers}.`,
    inlineCitation: `(${formatInlineAuthors(f.author, f.isOrg ?? false)}, ${f.year})`,
  };
}

// ─── Style Export ─────────────────────────────────────────────────────────────

let _idCounter = 0;
function generateUniqueId(): number {
  _idCounter += 1;
  return Date.now() * 1000 + (_idCounter % 1000);
}

export const iieHarvardStyle: CitationStyle = {
  name: "IIE Harvard",
  generate(type: SourceType, formData: CitationFormData): GeneratedCitation | null {
    if (!formData.author || !formData.pageName || !formData.year) return null;

    let partial: Pick<GeneratedCitation, "icon" | "html" | "inlineCitation"> | null = null;

    switch (type) {
      case "Website":        partial = formatWebsite(formData as WebsiteData); break;
      case "Book":           partial = formatBook(formData as BookData); break;
      case "PDF":            partial = formatPDF(formData as PDFData); break;
      case "YouTube":        partial = formatYouTube(formData as YouTubeData); break;
      case "Journal Article": partial = formatJournalArticle(formData as JournalArticleData); break;
      default:               return null;
    }

    return {
      ...partial,
      id: generateUniqueId(),
      type,
      plainText: toPlainText(partial.html),
      meta: formData,
    };
  },
};