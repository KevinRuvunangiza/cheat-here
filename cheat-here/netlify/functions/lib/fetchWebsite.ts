import * as cheerio from "cheerio";
import type { LookupResponse, LookupSuccess } from "../../../src/tools/referencer/lib/magicSearch.types";

interface JsonLdNode {
  headline?: string; name?: string;
  datePublished?: string; dateCreated?: string;
  publisher?: { name?: string }; provider?: { name?: string }; sourceOrganization?: { name?: string };
  author?: { name?: string }[] | { name?: string } | string;
}

function isSafeUrl(raw: string): boolean {
  try {
    const u = new URL(raw);
    if (!["http:", "https:"].includes(u.protocol)) return false;
    const h = u.hostname;
    if (/^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|::1|localhost)/i.test(h))
      return false;
    return true;
  } catch {
    return false;
  }
}

export async function fetchWebsite(url: string): Promise<LookupResponse> {
  if (!isSafeUrl(url)) {
    return { ok: false, message: "Invalid or disallowed URL." };
  }

  let res: Response;
  try {
    res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; CheatHereBot/1.0; +https://cheathere.co.za)",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      },
    });
  } catch {
    return { ok: false, message: "Could not reach that URL. Check it and try again." };
  }

  if (!res.ok) return { ok: false, message: `The page returned a ${res.status} error.` };

  const $ = cheerio.load(await res.text());
  let title = "", author = "", publishedDate = "", publisherName = "";

  $('script[type="application/ld+json"]').each((_, el) => {
    try {
      const node = (() => { const d = JSON.parse($(el).html() ?? "{}"); return Array.isArray(d) ? d[0] : d; })() as JsonLdNode;
      if (!title) title = node.headline ?? node.name ?? "";
      if (!publishedDate) publishedDate = node.datePublished ?? node.dateCreated ?? "";
      if (!publisherName) publisherName = node.publisher?.name ?? node.provider?.name ?? node.sourceOrganization?.name ?? "";
      if (!author) {
        const r = node.author;
        if (Array.isArray(r)) author = r.map((a) => a.name ?? "").filter(Boolean).join("; ");
        else if (typeof r === "object" && r?.name) author = r.name;
        else if (typeof r === "string") author = r;
      }
    } catch { /* malformed JSON-LD */ }
  });

  if (!title) title = $('meta[property="og:title"]').attr("content") ?? "";
  if (!publisherName) publisherName = $('meta[property="og:site_name"]').attr("content") ?? "";
  if (!title) title = $("title").first().text().trim();

  const now = new Date();
  const result: LookupSuccess & { dayAccessed: string; monthAccessed: string; yearAccessed: string } = {
    ok: true, sourceType: "Website", title,
    authors: author || publisherName,
    year: publishedDate.match(/\d{4}/)?.[0] ?? now.getFullYear().toString(),
    url, isOrg: !author && !!publisherName,
    dayAccessed: now.getDate().toString(),
    monthAccessed: now.toLocaleString("en-ZA", { month: "long" }),
    yearAccessed: now.getFullYear().toString(),
  };
  return result;
}