import type { LookupResponse } from "../../../src/tools/referencer/lib/magicSearch.types";

function joinAuthors(names: string[]): string {
  return names.filter(Boolean).join("; ");
}

interface CrossrefAuthor { family?: string; given?: string; name?: string; }
interface CrossrefWork {
  title?: string[];
  author?: CrossrefAuthor[];
  published?: { "date-parts": number[][] };
  "published-print"?: { "date-parts": number[][] };
  type?: string;
  "container-title"?: string[];
  volume?: string;
  issue?: string;
  page?: string;
  publisher?: string;
  URL?: string;
}

export async function fetchDoi(doi: string): Promise<LookupResponse> {
  const url = `https://api.crossref.org/works/${encodeURIComponent(doi)}`;

  const res = await fetch(url, {
    headers: { "User-Agent": "CheatHere/1.0 (mailto:hello@cheathere.co.za)" },
  });

  if (!res.ok) return { ok: false, message: `Crossref returned ${res.status}. DOI may not exist.` };

  const { message: w } = await res.json() as { message: CrossrefWork };

  const authors = joinAuthors(
    (w.author ?? []).map((a) => a.name ?? [a.family, a.given].filter(Boolean).join(" "))
  );
  const year =
    w.published?.["date-parts"]?.[0]?.[0]?.toString() ??
    w["published-print"]?.["date-parts"]?.[0]?.[0]?.toString() ?? "";

  if (w.type === "journal-article") {
    return {
      ok: true, sourceType: "Journal Article",
      title: w.title?.[0] ?? "", authors, year,
      journalName: w["container-title"]?.[0] ?? "",
      volume: w.volume ?? "", issue: w.issue ?? "", pageNumbers: w.page ?? "",
    };
  }

  return {
    ok: true, sourceType: "PDF",
    title: w.title?.[0] ?? "", authors, year,
    publisher: w.publisher ?? "", city: "",
    url: w.URL ?? `https://doi.org/${doi}`,
  };
}