import  { Router, type Request, type Response } from "express";
import type { LookupResponse, SearchResponse } from "../../tools/referencer/lib/magicSearch.types";
import { fetchBook } from "../scrappers/fetchBook";
import { fetchDoi } from "../scrappers/fetchDoi";
import { fetchYouTube } from "../scrappers/fetchYouTube";
import { fetchWebsite } from "../scrappers/fetchWebsite";
import { fetchBookSearch } from "../scrappers/fetchBookSearch";

const router = Router();

// GET /api/lookup?kind=isbn&value=9780140449136
router.get("/lookup", async (req: Request, res: Response) => {
  const { kind, value } = req.query;

  if (
    typeof kind !== "string" ||
    typeof value !== "string" ||
    !value.trim()
  ) {
    const err: LookupResponse = {
      ok: false,
      message: 'Missing required query params: "kind" and "value".',
    };
    res.status(400).json(err);
    return;
  }

  try {
    let result: LookupResponse;

    switch (kind) {
      case "isbn":
        result = await fetchBook(value.trim());
        break;
      case "doi":
        result = await fetchDoi(value.trim());
        break;
      case "youtube":
        result = await fetchYouTube(value.trim());
        break;
      case "url":
        result = await fetchWebsite(value.trim());
        break;
      default:
        result = { ok: false, message: `Unknown kind: "${kind}".` };
    }

    res.status(result.ok ? 200 : 422).json(result);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unexpected server error.";
    const body: LookupResponse = { ok: false, message };
    res.status(500).json(body);
  }
});

// GET /api/search?title=The+Republic
router.get("/search", async (req: Request, res: Response) => {
  const { title } = req.query;

  if (typeof title !== "string" || !title.trim()) {
    const err: SearchResponse = { ok: false, message: 'Missing required query param: "title".' };
    res.status(400).json(err);
    return;
  }

  try {
    const result = await fetchBookSearch(title.trim());
    res.status(result.ok ? 200 : 422).json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unexpected server error.";
    res.status(500).json({ ok: false, message });
  }
});

export default router;