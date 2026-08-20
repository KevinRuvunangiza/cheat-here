import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { FiCpu } from "react-icons/fi";

interface DetectionResult {
  aiPercentage: number;
  humanPercentage: number;
  confidence: string;
  sentenceScores: Array<{ sentence: string; aiScore: number }>;
}

interface WorkerProgressPayload {
  loaded?: number;
  total?: number;
}

interface WorkerMessagePayload {
  status: "progress" | "complete" | "error";
  data?: WorkerProgressPayload;
  output?: Array<{ label?: string; score?: number }>;
  overallAiPercentage?: number;
  sentenceScores?: Array<{ sentence: string; aiScore: number }>;
  error?: string;
}

const CircularScore = ({ value, label }: { value: number; label: string }) => {
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="relative flex h-28 w-28 items-center justify-center">
      <svg viewBox="0 0 120 120" className="h-28 w-28 -rotate-90">
        <circle cx="60" cy="60" r={radius} className="fill-none stroke-white/10" strokeWidth="10" />
        <circle
          cx="60"
          cy="60"
          r={radius}
          className="fill-none stroke-emerald-500"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute text-center">
        <p className="text-2xl font-semibold text-[#ededed]">{value}%</p>
        <p className="text-[10px] uppercase tracking-[0.28em] text-[#666666]">{label}</p>
      </div>
    </div>
  );
};

function getSentenceHighlightStyle(score: number) {
  const clamped = Math.max(0, Math.min(100, score));

  let r = 34;
  let g = 197;
  let b = 94;

  if (clamped <= 30) {
    const t = clamped / 30;
    r = Math.round(34 + (250 - 34) * t);
    g = Math.round(197 + (204 - 197) * t);
    b = Math.round(94 + (21 - 94) * t);
  } else if (clamped <= 70) {
    const t = (clamped - 30) / 40;
    r = Math.round(250 + (239 - 250) * t);
    g = Math.round(204 + (68 - 204) * t);
    b = Math.round(21 + (68 - 21) * t);
  } else {
    r = 239;
    g = 68;
    b = 68;
  }

  return {
    backgroundColor: `rgba(${r}, ${g}, ${b}, 0.18)`,
    border: `1px solid rgba(${r}, ${g}, ${b}, 0.28)`,
    color: clamped > 70 ? "#fef2f2" : "#f5f5f5",
  };
}

import { detectorWorker, type WorkerMessagePayload } from "../lib/detectorWorker";

export default function AIDetector() {
  const [text, setText] = useState("");
  const [isDetecting, setIsDetecting] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [result, setResult] = useState<DetectionResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const wordCount = useMemo(() => {
    const trimmed = text.trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).length;
  }, [text]);

  useEffect(() => {
    const handleMessage = (dataPayload: WorkerMessagePayload) => {
      const { status, data, output, overallAiPercentage, sentenceScores, error } = dataPayload;

      if (status === "progress") {
        const loaded = data?.loaded ?? 0;
        const total = data?.total ?? 0;
        const nextProgress = total > 0 ? Math.round((loaded / total) * 100) : 0;
        setDownloadProgress(Math.min(100, Math.max(0, nextProgress)));
        return;
      }

      if (status === "complete") {
        const scores = Array.isArray(output) ? output : [];
        const normalizeLabel = (label?: string) => label?.trim().toLowerCase() ?? "";

        const aiEntry = scores.find((item) => {
          const label = normalizeLabel(item.label);
          return label.includes("ai") || label.includes("fake") || label.includes("label_1") || label === "1";
        });

        const humanEntry = scores.find((item) => {
          const label = normalizeLabel(item.label);
          return label.includes("human") || label.includes("real") || label.includes("label_0") || label === "0";
        });

        const aiPercentage = Math.max(0, Math.min(100, Math.round((overallAiPercentage ?? (aiEntry?.score ?? 0) * 100))));
        const humanPercentage = Math.max(0, Math.min(100, Math.round((humanEntry?.score ?? 0) * 100)));

        setResult({
          aiPercentage,
          humanPercentage,
          confidence: aiPercentage >= humanPercentage ? "Likely AI-assisted phrasing" : "Likely human-style phrasing",
          sentenceScores: Array.isArray(sentenceScores) ? sentenceScores : [],
        });
        setDownloadProgress(100);
        setIsDetecting(false);
        setErrorMsg(null);
        return;
      }

      if (status === "error") {
        setErrorMsg(error ?? "Detection failed. Please try again.");
        setIsDetecting(false);
        setDownloadProgress(0);
        detectorWorker.reset();
      }
    };

    detectorWorker.addListener(handleMessage);

    return () => {
      detectorWorker.removeListener(handleMessage);
    };
  }, []);

  const handleDetect = () => {
    const trimmed = text.trim();
    if (!trimmed || wordCount < 15 || trimmed.length < 80) return;

    if (wordCount > 2500 || trimmed.length > 15000) {
      setErrorMsg("Please keep text under 2,500 words (15,000 characters) for analysis.");
      return;
    }

    setErrorMsg(null);
    setIsDetecting(true);
    setResult(null);
    setDownloadProgress(0);

    const worker = detectorWorker.get();
    worker.postMessage({ text: trimmed });
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#060606] text-[#ededed] ">
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(circle at top, rgba(34, 197, 94, 0.15), transparent 38%), linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
          backgroundSize: "100% 100%, 24px 24px, 24px 24px",
        }}
      />

      <main className="relative mx-auto mt-20 flex max-w-7xl flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        <motion.section
          layout
          className="rounded-[28px] border border-white/10 bg-[#0b0b0b]/90 p-5 shadow-[0_0_0_1px_rgba(255,255,255,0.03)_inset] backdrop-blur-xl sm:p-6"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-[0.35em] text-emerald-400/80">cheathere</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#ededed] sm:text-4xl">
                AI Detector
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-[#666666] sm:text-base">
                Know what Turnitin knows before you submit.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 self-start rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.28em] text-emerald-300">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(34,197,94,0.7)]" />
              Live scan
            </div>
          </div>
        </motion.section>

        <div className="grid gap-5 lg:grid-cols-[1.3fr_0.7fr]">
          <motion.section
            layout
            className="rounded-[30px] border border-white/10 bg-[#0d0d0d]/90 p-3 shadow-[0_0_0_1px_rgba(255,255,255,0.03)_inset] sm:p-4"
          >
            <div className="rounded-3xl border border-white/10 bg-[#080808] p-3 sm:p-4">
              <div className="mb-3 flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
                <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
                <span className="h-3 w-3 rounded-full bg-[#28c840]" />
              </div>

              <div className="rounded-[20px] border border-white/10 bg-[#050505] p-2 sm:p-3">
                <textarea
                  autoFocus
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                  placeholder="Paste your draft here and let the detector surface the signals that matter."
                  className="min-h-65 w-full resize-none border-none bg-transparent px-2 py-3 text-sm leading-7 text-[#f2f2f2] outline-none placeholder:text-[#666666] sm:min-h-80 sm:px-3 sm:text-[15px]"
                />

                <AnimatePresence mode="wait">
                  {isDetecting && (
                    <motion.div
                      key="progress"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      className="mt-3 border-t border-white/10 px-2 pt-3 text-[12px] uppercase tracking-[0.3em] text-[#999999] sm:px-3"
                    >
                      {downloadProgress > 0 && downloadProgress < 100 ? (
                        <span>{`> initializing neural weights: ${downloadProgress}%`}</span>
                      ) : (
                        <span>{"> preparing detector and loading model…"}</span>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

                {errorMsg && (
                  <div className="mt-3 rounded-xl border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-[12px] text-rose-300">
                    ⚠️ {errorMsg}
                  </div>
                )}

                <div className="mt-3 flex flex-col gap-4 border-t border-white/10 px-2 pt-3 sm:flex-row sm:items-end sm:justify-between sm:gap-6 sm:px-3">
                  <div className="flex flex-wrap items-center gap-2 text-[12px] uppercase tracking-[0.3em] text-[#666666]">
                    <span>{wordCount} words</span>
                    <span className="text-white/20">•</span>
                    <span>{text.length} chars</span>
                  </div>

                  <div className="flex flex-col items-start gap-2 sm:items-end">
                    <button
                      type="button"
                      onClick={handleDetect}
                      disabled={isDetecting || !text.trim() || wordCount < 15 || text.trim().length < 80}
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm font-medium text-emerald-300 transition hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:border-white/10 disabled:bg-white/5 disabled:text-[#666666]"
                    >
                      <FiCpu className="text-sm" />
                      {isDetecting ? "Scanning…" : "Detect Text"}
                    </button>
                    {text.trim().length > 0 && (wordCount < 15 || text.trim().length < 80) ? (
                      <p className="max-w-[280px] text-left text-[11px] uppercase tracking-[0.24em] text-[#777777] sm:text-right">
                        Please enter at least 15 words and 80 characters for analysis.
                      </p>
                    ) : null}
                  </div>
                </div>

                {result?.sentenceScores?.length ? (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-4 rounded-[22px] border border-white/10 bg-[#080808] p-3 sm:p-4"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.3em] text-[#666666]">Sentence-level view</p>
                        <p className="mt-1 text-sm text-[#999999]">Highlighted sentences show where the model is most confident.</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.24em] text-[#666666]">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-emerald-300">
                          <span className="h-2 w-2 rounded-full bg-emerald-400" />
                          Low
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/20 bg-amber-500/10 px-2.5 py-1 text-amber-300">
                          <span className="h-2 w-2 rounded-full bg-amber-400" />
                          Mixed
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/20 bg-rose-500/10 px-2.5 py-1 text-rose-300">
                          <span className="h-2 w-2 rounded-full bg-rose-400" />
                          High
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 rounded-[18px] border border-white/10 bg-[#050505] p-3 text-sm leading-8 text-[#f2f2f2] whitespace-pre-wrap">
                      {result.sentenceScores.map((entry, index) => (
                        <span
                          key={`${entry.sentence}-${index}`}
                          className="mr-1.5 inline-flex rounded-md px-1.5 py-1"
                          style={getSentenceHighlightStyle(entry.aiScore)}
                        >
                          {entry.sentence}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                ) : null}
              </div>
            </div>
          </motion.section>

          <motion.aside layout className="flex flex-col gap-5">
            <div className="rounded-[28px] border border-white/10 bg-[#0b0b0b]/90 p-5 shadow-[0_0_0_1px_rgba(255,255,255,0.03)_inset]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.35em] text-[#666666]">Signal overview</p>
                  <h2 className="mt-1 text-xl font-semibold text-[#ededed]">Detection results</h2>
                </div>
                <div className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-[11px] uppercase tracking-[0.28em] text-emerald-300">
                  {isDetecting ? "Analyzing" : result ? "Ready" : "Waiting"}
                </div>
              </div>

              <AnimatePresence mode="wait">
                {isDetecting ? (
                  <motion.div
                    key="loading"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    className="mt-5 rounded-3xl border border-white/10 bg-[#080808] p-4"
                  >
                    <div className="flex items-center gap-3 text-sm text-[#999999]">
                      <div className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-400" />
                      Running the local detector model on your draft.
                    </div>
                  </motion.div>
                ) : result ? (
                  <motion.div
                    key="result"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    className="mt-5 space-y-4"
                  >
                    <div className="rounded-3xl border border-white/10 bg-[#080808] p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-[11px] uppercase tracking-[0.3em] text-[#666666]">AI vs Human</p>
                          <p className="mt-1 text-sm text-[#999999]">Likelihood breakdown</p>
                        </div>
                        <div className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-[11px] uppercase tracking-[0.28em] text-emerald-300">
                          {result.confidence}
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-center">
                        <CircularScore value={result.aiPercentage} label="AI" />
                      </div>

                      <div className="mt-4 flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-[#999999]">
                        <span>Human</span>
                        <span className="font-medium text-[#ededed]">{result.humanPercentage}%</span>
                      </div>
                    </div>

                    <div className="rounded-[22px] border border-white/10 bg-[#080808] p-4">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-[#ededed]">Model confidence</p>
                        <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] uppercase tracking-[0.24em] text-emerald-300">
                          {result.aiPercentage >= result.humanPercentage ? "elevated" : "balanced"}
                        </span>
                      </div>
                      <div className="mt-3 h-2 rounded-full bg-white/10">
                        <motion.div
                          layout
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.max(result.aiPercentage, result.humanPercentage)}%` }}
                          className="h-full rounded-full bg-emerald-500"
                        />
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    className="mt-5 rounded-3xl border border-dashed border-white/10 bg-[#080808] p-4 text-sm text-[#666666]"
                  >
                    Results will appear here once you run a scan.
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.aside>
        </div>
      </main>
      
      <p className="absolute bottom-3 left-1/2 -translate-x-1/2 text-[10px] uppercase tracking-[0.24em] text-[#666666] sm:text-[11px]">
        *ai detectors are not 100% accurate and can make mistakes. human verification is advised.
      </p>
    </div>
  );
}
