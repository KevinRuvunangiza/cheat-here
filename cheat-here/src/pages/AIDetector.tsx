import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { FiCpu } from "react-icons/fi";

interface DetectionResult {
  aiScore: number;
  humanScore: number;
  perplexity: "low" | "medium" | "high";
  burstiness: "low" | "medium" | "high";
  confidence: string;
}

const riskStyles = {
  low: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  medium: "border-amber-500/30 bg-amber-500/10 text-amber-300",
  high: "border-rose-500/30 bg-rose-500/10 text-rose-300",
} as const;

const CircularScore = ({
  value,
  label,
}: {
  value: number;
  label: string;
}) => {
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

export default function AIDetector() {
  const [text, setText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<DetectionResult | null>(null);

  const wordCount = useMemo(() => {
    const trimmed = text.trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).length;
  }, [text]);

  const handleDetect = () => {
    if (!text.trim()) return;

    setIsLoading(true);
    setResult(null);

    window.setTimeout(() => {
      setResult({
        aiScore: 84,
        humanScore: 16,
        perplexity: "medium",
        burstiness: "high",
        confidence: "Pattern match suggests AI-assisted phrasing",
      });
      setIsLoading(false);
    }, 900);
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

      <main className="relative mx-auto flex max-w-7xl flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8 lg:py-10 mt-20">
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

                <div className="mt-3 flex flex-col gap-3 border-t border-white/10 px-2 pt-3 sm:flex-row sm:items-center sm:justify-between sm:px-3">
                  <div className="flex items-center gap-3 text-[12px] uppercase tracking-[0.3em] text-[#666666]">
                    <span>{wordCount} words</span>
                    <span className="text-white/20">•</span>
                    <span>{text.length} chars</span>
                  </div>

                  <button
                    type="button"
                    onClick={handleDetect}
                    disabled={isLoading || !text.trim()}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm font-medium text-emerald-300 transition hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:border-white/10 disabled:bg-white/5 disabled:text-[#666666]"
                  >
                    <FiCpu className="text-sm" />
                    {isLoading ? "Scanning…" : "Detect Text"}
                  </button>
                </div>
              </div>
            </div>
          </motion.section>

          <motion.aside
            layout
            className="flex flex-col gap-5"
          >
            <div className="rounded-[28px] border border-white/10 bg-[#0b0b0b]/90 p-5 shadow-[0_0_0_1px_rgba(255,255,255,0.03)_inset]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.35em] text-[#666666]">Signal overview</p>
                  <h2 className="mt-1 text-xl font-semibold text-[#ededed]">Detection results</h2>
                </div>
                <div className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-[11px] uppercase tracking-[0.28em] text-emerald-300">
                  {isLoading ? "Analyzing" : result ? "Ready" : "Waiting"}
                </div>
              </div>

              <AnimatePresence mode="wait">
                {isLoading ? (
                  <motion.div
                    key="loading"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    className="mt-5 rounded-3xl border border-white/10 bg-[#080808] p-4"
                  >
                    <div className="flex items-center gap-3 text-sm text-[#999999]">
                      <div className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-400" />
                      Building a high-signal interpretation from your draft.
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
                        <CircularScore value={result.aiScore} label="AI" />
                      </div>

                      <div className="mt-4 flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-[#999999]">
                        <span>Human</span>
                        <span className="font-medium text-[#ededed]">{result.humanScore}%</span>
                      </div>
                    </div>

                    <div className="grid gap-3">
                      <div className="rounded-[22px] border border-white/10 bg-[#080808] p-4">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium text-[#ededed]">Perplexity</p>
                          <span className={`rounded-full border px-2.5 py-1 text-[11px] uppercase tracking-[0.24em] ${riskStyles[result.perplexity]}`}>
                            {result.perplexity}
                          </span>
                        </div>
                        <div className="mt-3 h-2 rounded-full bg-white/10">
                          <motion.div
                            layout
                            initial={{ width: 0 }}
                            animate={{ width: result.perplexity === "high" ? "88%" : result.perplexity === "medium" ? "64%" : "36%" }}
                            className="h-full rounded-full bg-emerald-500"
                          />
                        </div>
                      </div>

                      <div className="rounded-[22px] border border-white/10 bg-[#080808] p-4">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium text-[#ededed]">Burstiness</p>
                          <span className={`rounded-full border px-2.5 py-1 text-[11px] uppercase tracking-[0.24em] ${riskStyles[result.burstiness]}`}>
                            {result.burstiness}
                          </span>
                        </div>
                        <div className="mt-3 h-2 rounded-full bg-white/10">
                          <motion.div
                            layout
                            initial={{ width: 0 }}
                            animate={{ width: result.burstiness === "high" ? "78%" : result.burstiness === "medium" ? "54%" : "32%" }}
                            className="h-full rounded-full bg-emerald-500"
                          />
                        </div>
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
