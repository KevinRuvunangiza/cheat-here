import type { LookupResponse } from "../../../src/tools/referencer/lib/magicSearch.types";

interface OEmbedResponse { title?: string; author_name?: string; }

export async function fetchYouTube(videoUrl: string): Promise<LookupResponse> {
  const endpoint = `https://www.youtube.com/oembed?url=${encodeURIComponent(videoUrl)}&format=json`;
  const res = await fetch(endpoint);

  if (!res.ok) {
    return { ok: false, message: `YouTube oEmbed returned ${res.status}. The video may be private or unavailable.` };
  }

  const data = await res.json() as OEmbedResponse;
  return {
    ok: true, sourceType: "YouTube",
    title: data.title ?? "",
    // YouTube oEmbed does not provide publish date; fallback to current year (user should verify upload year)
    year: new Date().getFullYear().toString(),
    url: videoUrl,
    isOrg: true,
  };
}