import type { SearchResponse, BookSearchResult } from "../../../src/tools/referencer/lib/magicSearch.types";

interface OLDoc { key: string; title?: string; author_name?: string[]; first_publish_year?: number; publisher?: string[]; isbn?: string[]; }

export async function fetchBookSearch(title: string): Promise<SearchResponse> {
  const url = `https://openlibrary.org/search.json?title=${encodeURIComponent(title)}&limit=5&fields=key,title,author_name,first_publish_year,publisher,isbn`;

  const res = await fetch(url, {
    headers: { "User-Agent": "CheatHere/1.0 (mailto:hello@cheathere.co.za)" },
  });

  if (!res.ok) return { ok: false, message: `Open Library search returned ${res.status}.` };

  const json = await res.json() as { docs: OLDoc[] };
  if (!json.docs?.length) return { ok: false, message: `No books found for "${title}". Try a different title or use an ISBN.` };

  const results: BookSearchResult[] = json.docs.map((doc) => ({
    key: doc.key ?? "",
    title: doc.title ?? "Unknown title",
    authors: (doc.author_name ?? []).join("; "),
    year: doc.first_publish_year?.toString() ?? "",
    publisher: doc.publisher?.[0] ?? "",
    isbn: doc.isbn?.[0] ?? "",
  }));

  return { ok: true, results };
}