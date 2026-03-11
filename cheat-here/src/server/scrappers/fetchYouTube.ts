import type { LookupResponse } from "../../tools/referencer/lib/magicSearch.types";

interface OEmbedResponse {
  title?: string;
  author_name?: string;
}

export async function fetchYouTube(videoUrl: string): Promise<LookupResponse> {
  const endpoint = `https://www.youtube.com/oembed?url=${encodeURIComponent(videoUrl)}&format=json`;

  const res = await fetch(endpoint);

  if (!res.ok) {
    return {
      ok: false,
      message: `YouTube oEmbed returned ${res.status}. The video may be private or unavailable.`,
    };
  }

  const data = await res.json() as OEmbedResponse;
  const now = new Date();

  return {
    ok: true,
    sourceType: "YouTube",
    title: data.title ?? "",
    authors: data.author_name ?? "",
    year: now.getFullYear().toString(),
    url: videoUrl,
    isOrg: true, // YouTube channels are treated as organisations in Harvard style
  };
}