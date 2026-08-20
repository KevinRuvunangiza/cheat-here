import type { Config, Context } from "@netlify/functions";
import { fetchBook }       from "./lib/fetchBook";
import { fetchDoi }        from "./lib/fetchDoi";
import { fetchYouTube }    from "./lib/fetchYouTube";
import { fetchWebsite }    from "./lib/fetchWebsite";
import type { LookupResponse } from "../../src/tools/referencer/lib/magicSearch.types";

export default async function handler(req: Request, _ctx: Context): Promise<Response> {
  const ALLOWED_ORIGINS = [
    "https://cheathere.co.za",
    "http://localhost:5173",
    "http://localhost:8888",
  ];
  const origin = req.headers.get("origin") ?? "";
  const allowedOrigin = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];

  const headers = {
    "Access-Control-Allow-Origin": allowedOrigin,
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Content-Type": "application/json",
    "Vary": "Origin",
  };

  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (req.method !== "GET")     return new Response(JSON.stringify({ ok: false, message: "Method not allowed." }), { status: 405, headers });

  const { searchParams } = new URL(req.url);
  const kind  = searchParams.get("kind")  ?? "";
  const value = searchParams.get("value") ?? "";

  if (!kind || !value.trim()) {
    return new Response(
      JSON.stringify({ ok: false, message: 'Missing required query params: "kind" and "value".' }),
      { status: 400, headers }
    );
  }

  try {
    let result: LookupResponse;
    switch (kind) {
      case "isbn":    result = await fetchBook(value.trim());    break;
      case "doi":     result = await fetchDoi(value.trim());     break;
      case "youtube": result = await fetchYouTube(value.trim()); break;
      case "url":     result = await fetchWebsite(value.trim()); break;
      default:        result = { ok: false, message: `Unknown kind: "${kind}".` };
    }
    return new Response(JSON.stringify(result), { status: result.ok ? 200 : 422, headers });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unexpected server error.";
    return new Response(JSON.stringify({ ok: false, message }), { status: 500, headers });
  }
}

export const config: Config = { path: "/api/lookup" };