import * as cheerio from "cheerio";
import type { LookupResponse, LookupSuccess } from "../../tools/referencer/lib/magicSearch.types";

interface JsonLdNode {
  headline?: string;
  name?: string;
  datePublished?: string;
  dateCreated?: string;
  publisher?: { name?: string };
  provider?: { name?: string };
  sourceOrganization?: { name?: string };
  author?: { name?: string }[] | { name?: string } | string;
}

export async function fetchWebsite(url: string): Promise<LookupResponse> {
  let res: Response;

  try {
    res = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; CheatHereBot/1.0; +https://cheathere.co.za)",
        // Some sites block requests without an Accept header
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      },
    });
  } catch {
    return { ok: false, message: "Could not reach that URL. Check it and try again." };
  }

  if (!res.ok) {
    return { ok: false, message: `The page returned a ${res.status} error.` };
  }

  const html = await res.text();
  const $ = cheerio.load(html);

  let title = "";
  let author = "";
  let publishedDate = "";
  let publisherName = "";

  // ── Priority 1: JSON-LD structured data ──────────────────────────────────
  $('script[type="application/ld+json"]').each((_, el) => {
    try {
      const raw = $(el).html() ?? "{}";
      const data = JSON.parse(raw) as JsonLdNode | JsonLdNode[];
      const node: JsonLdNode = Array.isArray(data) ? data[0] : data;

      if (!title) title = node.headline ?? node.name ?? "";
      if (!publishedDate) publishedDate = node.datePublished ?? node.dateCreated ?? "";
      if (!publisherName) {
        publisherName =
          node.publisher?.name ??
          node.provider?.name ??
          node.sourceOrganization?.name ??
          "";
      }

      if (!author) {
        const raw = node.author;
        if (Array.isArray(raw)) {
          author = raw.map((a) => a.name ?? "").filter(Boolean).join("; ");
        } else if (typeof raw === "object" && raw?.name) {
          author = raw.name;
        } else if (typeof raw === "string") {
          author = raw;
        }
      }
    } catch {
      // Malformed JSON-LD — skip silently
    }
  });

  // ── Priority 2: Open Graph ────────────────────────────────────────────────
  if (!title) {
    title = $('meta[property="og:title"]').attr("content") ?? "";
  }
  if (!publisherName) {
    publisherName = $('meta[property="og:site_name"]').attr("content") ?? "";
  }

  // ── Priority 3: Plain <title> tag ─────────────────────────────────────────
  if (!title) {
    title = $("title").first().text().trim();
  }

  const year = publishedDate.match(/\d{4}/)?.[0] ?? new Date().getFullYear().toString();

  // Pre-fill today's date as the access date
  const now = new Date();
  const dayAccessed = now.getDate().toString();
  const monthAccessed = now.toLocaleString("en-ZA", { month: "long" });
  const yearAccessed = now.getFullYear().toString();

  // If no named author found, fall back to the site name as an org author
  const resolvedAuthor = author || publisherName;
  const isOrg = !author && !!publisherName;

  const result: LookupSuccess & {
    dayAccessed: string;
    monthAccessed: string;
    yearAccessed: string;
  } = {
    ok: true,
    sourceType: "Website",
    title,
    authors: resolvedAuthor,
    year,
    url,
    isOrg,
    dayAccessed,
    monthAccessed,
    yearAccessed,
  };

  return result;
}