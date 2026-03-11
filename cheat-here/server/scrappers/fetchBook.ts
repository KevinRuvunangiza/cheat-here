import type { LookupResponse } from "../../tools/referencer/lib/magicSearch.types";

function joinAuthors(names: string[]): string {
  return names.filter(Boolean).join("; ");
}

export async function fetchBook(isbn: string): Promise<LookupResponse> {
  const url = `https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&format=json&jscmd=data`;

  const res = await fetch(url);
  if (!res.ok) {
    return { ok: false, message: `Open Library returned ${res.status}.` };
  }

  const json = await res.json() as Record<string, unknown>;
  const book = json[`ISBN:${isbn}`] as {
    title?: string;
    authors?: { name: string }[];
    publishers?: { name: string }[];
    publish_date?: string;
    publish_places?: { name: string }[];
  } | undefined;

  if (!book) {
    return { ok: false, message: `ISBN "${isbn}" was not found in Open Library.` };
  }

  const authors = joinAuthors((book.authors ?? []).map((a) => a.name));
  const year = (book.publish_date ?? "").match(/\d{4}/)?.[0] ?? "";
  const publisher = book.publishers?.[0]?.name ?? "";
  const city = book.publish_places?.[0]?.name ?? "";

  return {
    ok: true,
    sourceType: "Book",
    title: book.title ?? "",
    authors,
    year,
    publisher,
    city,
  };
}