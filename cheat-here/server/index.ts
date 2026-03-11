import express from "express";
import cors from "cors";
import path from "path";
import { fetchBook } from "./scrappers/fetchBook";
import { fetchDoi } from "./scrappers/fetchDoi";
import { fetchYouTube } from "./scrappers/fetchYouTube";
import { fetchWebsite } from "./scrappers/fetchWebsite";
import { fetchBookSearch } from "./scrappers/fetchBookSearch";
import type { LookupResponse, SearchResponse } from "../src/tools/referencer/lib/magicSearch.types";

const app = express();
const PORT = process.env.PORT ?? 3001;
const isProd = process.env.NODE_ENV === "production";

app.use(cors({
  origin: isProd
    ? ["https://cheathere.co.za"]
    : ["http://localhost:5173", "http://127.0.0.1:5173"],
  methods: ["GET", "OPTIONS"],
  allowedHeaders: ["Content-Type"],
}));

app.use(express.json());

// ─── Health check ─────────────────────────────────────────────────────────────
app.get("/api/health", (_req, res) => {
  res.json({ ok: true, message: "CheatHere API is running." });
});

// ─── GET /api/lookup?kind=isbn&value=... ──────────────────────────────────────
app.get("/api/lookup", async (req, res) => {
  const { kind, value } = req.query;

  if (typeof kind !== "string" || typeof value !== "string" || !value.trim()) {
    res.status(400).json({ ok: false, message: 'Missing required query params: "kind" and "value".' });
    return;
  }

  try {
    let result: LookupResponse;
    switch (kind) {
      case "isbn":    result = await fetchBook(value.trim()); break;
      case "doi":     result = await fetchDoi(value.trim()); break;
      case "youtube": result = await fetchYouTube(value.trim()); break;
      case "url":     result = await fetchWebsite(value.trim()); break;
      default:        result = { ok: false, message: `Unknown kind: "${kind}".` };
    }
    res.status(result.ok ? 200 : 422).json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unexpected server error.";
    res.status(500).json({ ok: false, message });
  }
});

// ─── GET /api/search?title=... ────────────────────────────────────────────────
app.get("/api/search", async (req, res) => {
  const { title } = req.query;

  if (typeof title !== "string" || !title.trim()) {
    res.status(400).json({ ok: false, message: 'Missing required query param: "title".' } as SearchResponse);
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

// ─── Production: serve the Vite build ────────────────────────────────────────
if (isProd) {
  const distPath = path.resolve(__dirname, "../dist");
  app.use(express.static(distPath));
  app.get(/^(?!\/api).*/, (_req, res) => {
    res.sendFile(path.join(distPath, "index.html"));
  });
}

app.listen(PORT, () => {
  console.log(`
  ┌─────────────────────────────────────────┐
  │  CheatHere API server                   │
  │  http://localhost:${PORT}                  │
  │  Mode: ${isProd ? "production          " : "development (CORS open)"}        │
  └─────────────────────────────────────────┘
  `);
});

export default app;