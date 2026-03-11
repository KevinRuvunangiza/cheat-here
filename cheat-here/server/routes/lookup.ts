import { Router, type Request, type Response } from "express";
import type { LookupResponse } from "../../tools/referencer/lib/magicSearch.types";
import { fetchBook } from "../scrappers/fetchBook";
import { fetchDoi } from "../scrappers/fetchDoi";
import { fetchYouTube } from "../scrappers/fetchYouTube";
import { fetchWebsite } from "../scrappers/fetchWebsite";

const router = Router();

// GET /api/lookup?kind=isbn&value=9780140449136
router.get("/", async (req: Request, res: Response) => {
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

export default router;