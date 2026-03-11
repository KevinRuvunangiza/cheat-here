import type { Config, Context } from "@netlify/functions";
import { fetchBookSearch } from "./lib/fetchBookSearch";

export default async function handler(req: Request, _ctx: Context): Promise<Response> {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Content-Type": "application/json",
  };

  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (req.method !== "GET")     return new Response(JSON.stringify({ ok: false, message: "Method not allowed." }), { status: 405, headers });

  const { searchParams } = new URL(req.url);
  const title = searchParams.get("title") ?? "";

  if (!title.trim()) {
    return new Response(
      JSON.stringify({ ok: false, message: 'Missing required query param: "title".' }),
      { status: 400, headers }
    );
  }

  try {
    const result = await fetchBookSearch(title.trim());
    return new Response(JSON.stringify(result), { status: result.ok ? 200 : 422, headers });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unexpected server error.";
    return new Response(JSON.stringify({ ok: false, message }), { status: 500, headers });
  }
}

export const config: Config = { path: "/api/search" };