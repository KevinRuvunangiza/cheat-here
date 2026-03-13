import { motion } from "framer-motion";
import { TbSparkles, TbLock } from "react-icons/tb";

// ─── Mac traffic-light strip ──────────────────────────────────────────────────

function TitleBar({ label }: { label: string }) {
  return (
    <div
      className="flex items-center gap-2 px-4 h-9 flex-shrink-0"
      style={{
        borderBottom: "1px solid rgba(255,255,255,0.05)",
        background: "rgba(255,255,255,0.015)",
      }}
    >
      <div className="flex items-center gap-1.5">
        <div className="w-3 h-3 rounded-full" style={{ background: "#ff5f57", opacity: 0.5 }} />
        <div className="w-3 h-3 rounded-full" style={{ background: "#febc2e", opacity: 0.5 }} />
        <div className="w-3 h-3 rounded-full" style={{ background: "#28c840", opacity: 0.5 }} />
      </div>
      <span
        className="mx-auto text-[11px]"
        style={{
          color: "rgba(255,255,255,0.2)",
          fontFamily: "ui-monospace, monospace",
          letterSpacing: "0.02em",
        }}
      >
        {label}
      </span>
    </div>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function CreditsCard() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1], delay: 0.05 }}
      className="rounded-2xl overflow-hidden"
      style={{
        background: "rgba(14,14,18,0.7)",
        border: "1px solid rgba(255,255,255,0.07)",
      }}
    >
      <TitleBar label="credits.cheathere" />

      <div className="p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">

          {/* Left — info */}
          <div className="flex items-start gap-4">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.07)",
              }}
            >
              <TbSparkles size={18} style={{ color: "rgba(255,255,255,0.2)" }} />
            </div>

            <div>
              <div className="flex items-center gap-2 mb-1">
                <span
                  className="font-bold text-[15px]"
                  style={{
                    color: "rgba(255,255,255,0.35)",
                    fontFamily: "'DM Sans', sans-serif",
                    letterSpacing: "-0.02em",
                  }}
                >
                  AI Credits
                </span>
                <span
                  className="flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full"
                  style={{
                    background: "rgba(255,255,255,0.04)",
                    color: "rgba(255,255,255,0.2)",
                    border: "1px solid rgba(255,255,255,0.07)",
                    fontFamily: "ui-monospace, monospace",
                    letterSpacing: "0.06em",
                  }}
                >
                  <TbLock size={9} /> COMING SOON
                </span>
              </div>
              <p
                className="text-[12px] max-w-xs"
                style={{ color: "rgba(255,255,255,0.25)", fontFamily: "'DM Sans', sans-serif", lineHeight: 1.5 }}
              >
                Credits will power the AI Humanizer &amp; AI Detector. Top up via SnapScan — pay only for what you use.
              </p>
            </div>
          </div>

          {/* Right — blurred counter */}
          <div className="flex-shrink-0 flex flex-col items-start sm:items-end gap-1.5">
            <div className="flex items-baseline gap-1.5" style={{ filter: "blur(5px)", pointerEvents: "none", userSelect: "none" }}>
              <span
                className="font-black text-white"
                style={{ fontSize: 36, letterSpacing: "-0.05em", fontFamily: "'DM Sans', sans-serif", opacity: 0.35 }}
              >
                250
              </span>
              <span
                className="text-[12px]"
                style={{ color: "rgba(255,255,255,0.3)", fontFamily: "ui-monospace, monospace" }}
              >
                credits left
              </span>
            </div>
            {/* Progress bar */}
            <div
              className="w-40 h-1.5 rounded-full overflow-hidden"
              style={{ background: "rgba(255,255,255,0.05)" }}
            >
              <div
                className="h-full rounded-full w-full"
                style={{ background: "rgba(255,255,255,0.07)", filter: "blur(1px)" }}
              />
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}