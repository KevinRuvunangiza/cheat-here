import express from "express";
import cors from "cors";
import path from "path";
import lookupRouter from "./routes/lookup";

const app = express();
const PORT = process.env.PORT ?? 3001;
const isProd = process.env.NODE_ENV === "production";

// ─── CORS ─────────────────────────────────────────────────────────────────────
// In development, Vite runs on :5173 and proxies /api → :3001.
// In production, frontend and backend are on the same origin, so CORS is a
// non-issue — but we keep the header for any external API clients.

app.use(
  cors({
    origin: isProd
      ? ["https://cheathere.co.za"] // ← swap for your prod domain
      : ["http://localhost:5173", "http://127.0.0.1:5173"],
    methods: ["GET", "OPTIONS"],
    allowedHeaders: ["Content-Type"],
  })
);

// ─── Body parser (not needed for GET-only routes, but good to have) ──────────
app.use(express.json());

// ─── Health check — open http://localhost:3001/api/health to verify Express is up
app.get("/api/health", (_req, res) => {
  res.json({ ok: true, message: "CheatHere API is running." });
});

// ─── API Routes ───────────────────────────────────────────────────────────────
app.use("/api/lookup", lookupRouter);

// ─── Production: serve the Vite build ────────────────────────────────────────
// After running `npm run build`, Express serves the static dist/ folder.
// This means a single `npm run start` boots the whole app.

if (isProd) {
  const distPath = path.resolve(__dirname, "../dist");
  app.use(express.static(distPath));

  // All non-API routes return index.html so React Router handles them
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