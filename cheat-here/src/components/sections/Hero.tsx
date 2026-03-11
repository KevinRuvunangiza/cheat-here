import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { TbSparkles, TbArrowRight, TbQuote, TbFileText } from "react-icons/tb";
import MacWindow from "../ui/MacWindow";

// ─── Mock Window Content ──────────────────────────────────────────────────────

const MOCK_CITATIONS = [
  { author: "Harari, Y.N.", year: 2015, title: "Sapiens: A Brief History...", style: "Harvard" },
  { author: "Kahneman, D.", year: 2011, title: "Thinking, Fast and Slow",     style: "APA"     },
  { author: "Foucault, M.", year: 1977, title: "Discipline and Punish",       style: "Chicago" },
];

function ReferencerMock() {
  return (
    <MacWindow title="referencer — untitled.docx" className="w-full">
      <div className="p-3 sm:p-4 space-y-2 sm:space-y-3">
        {/* Search bar mock */}
        <div
          className="flex items-center gap-2 px-3 h-8 rounded-lg text-[11px]"
          style={{
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.08)",
            color: "rgba(255,255,255,0.25)",
            fontFamily: "ui-monospace, monospace",
          }}
        >
          <TbFileText size={12} />
          <span className="truncate">Paste source URL or DOI...</span>
          <span
            className="ml-auto px-1.5 py-0.5 rounded text-[9px] flex-shrink-0"
            style={{
              background: "rgba(74,222,128,0.15)",
              color: "#4ade80",
              border: "1px solid rgba(74,222,128,0.2)",
            }}
          >
            Harvard
          </span>
        </div>

        {/* Citations */}
        <div className="space-y-2">
          {MOCK_CITATIONS.map((c, i) => (
            <motion.div
              key={c.author}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 + i * 0.15, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="flex items-start gap-2 sm:gap-2.5 px-2.5 sm:px-3 py-2 sm:py-2.5 rounded-lg"
              style={{
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.05)",
              }}
            >
              <TbQuote size={12} style={{ color: "#4ade80", marginTop: 1, flexShrink: 0 }} />
              <p
                className="flex-1 text-[10px] sm:text-[11px] leading-relaxed min-w-0"
                style={{ color: "rgba(255,255,255,0.7)", fontFamily: "ui-monospace, monospace" }}
              >
                {c.author} ({c.year}).{" "}
                <span style={{ color: "rgba(255,255,255,0.4)" }} className="truncate">{c.title}</span>
              </p>
              <span
                className="text-[9px] px-1.5 py-0.5 rounded flex-shrink-0"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  color: "rgba(255,255,255,0.3)",
                  border: "1px solid rgba(255,255,255,0.07)",
                }}
              >
                {c.style}
              </span>
            </motion.div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="flex items-center justify-between pt-1">
          <span
            className="text-[10px]"
            style={{ color: "rgba(255,255,255,0.2)", fontFamily: "ui-monospace, monospace" }}
          >
            3 references generated
          </span>
          <motion.button
            className="flex items-center gap-1 text-[10px] font-semibold px-2.5 py-1 rounded-md"
            style={{
              background: "rgba(74,222,128,0.15)",
              color: "#4ade80",
              border: "1px solid rgba(74,222,128,0.2)",
            }}
            whileHover={{ background: "rgba(74,222,128,0.25)" }}
            transition={{ duration: 0.1 }}
          >
            Copy all <TbArrowRight size={10} />
          </motion.button>
        </div>
      </div>
    </MacWindow>
  );
}

// ─── Hero ─────────────────────────────────────────────────────────────────────

export default function Hero() {
  return (
    <section className="relative min-h-screen flex items-center pt-14 overflow-hidden">
      {/* Background glows */}
      <div
        className="absolute pointer-events-none"
        style={{
          top: "10%", left: "50%", transform: "translateX(-50%)",
          width: 800, height: 400,
          background: "radial-gradient(ellipse, rgba(74,222,128,0.04) 0%, transparent 70%)",
          filter: "blur(40px)",
        }}
      />
      <div
        className="absolute pointer-events-none"
        style={{
          top: "40%", right: "-10%",
          width: 500, height: 500,
          background: "radial-gradient(ellipse, rgba(74,222,128,0.03) 0%, transparent 70%)",
          filter: "blur(60px)",
        }}
      />

      <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-12 lg:py-0">
        <div className="grid lg:grid-cols-2 gap-8 sm:gap-12 lg:gap-16 items-center">

          {/* ── Copy ── */}
          <div className="text-center lg:text-left">
            {/* Eyebrow */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-5 sm:mb-6"
              style={{
                background: "rgba(74,222,128,0.08)",
                border: "1px solid rgba(74,222,128,0.18)",
              }}
            >
              <div
                className="w-1.5 h-1.5 rounded-full bg-green-400"
                style={{ boxShadow: "0 0 6px #4ade80" }}
              />
              <span
                className="text-[10px] sm:text-[11px] font-semibold uppercase"
                style={{
                  color: "#4ade80",
                  letterSpacing: "0.12em",
                  fontFamily: "ui-monospace, monospace",
                }}
              >
                Referencer is live — it&apos;s free
              </span>
            </motion.div>

            {/* H1 */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="font-black text-white leading-none mb-5 sm:mb-6"
              style={{
                fontSize: "clamp(40px, 8vw, 80px)",
                letterSpacing: "-0.04em",
                fontFamily: "'DM Sans', sans-serif",
              }}
            >
              Stop Playing
              <br />
              <span
                style={{
                  background: "linear-gradient(135deg, #4ade80 0%, #86efac 50%, #fff 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                Fair.
              </span>{" "}
              Get the
              <br />
              Grade.
            </motion.h1>

            {/* Subheadline */}
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="text-[15px] sm:text-[16px] leading-relaxed mb-7 sm:mb-8 max-w-lg mx-auto lg:mx-0"
              style={{
                color: "rgba(255,255,255,0.45)",
                fontFamily: "'DM Sans', sans-serif",
              }}
            >
              The ultimate toolkit for surviving modern university. Built for students
              who are done pretending AI doesn&apos;t exist. Built for your 2am panic.
              Built for{" "}
              <span style={{ color: "rgba(255,255,255,0.75)" }}>Sandton to Soweto.</span>
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col sm:flex-row flex-wrap items-center justify-center lg:justify-start gap-3"
            >
              <Link to="/referencer" style={{ textDecoration: "none" }} className="w-full sm:w-auto">
                <motion.div
                  className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold text-[13px] cursor-pointer w-full sm:w-auto"
                  style={{
                    background: "#4ade80",
                    color: "#030a05",
                    letterSpacing: "-0.01em",
                    fontFamily: "'DM Sans', sans-serif",
                    boxShadow: "0 0 0 1px rgba(74,222,128,0.4)",
                  }}
                  whileHover={{ boxShadow: "0 0 30px rgba(74,222,128,0.35), 0 0 0 1px rgba(74,222,128,0.5)", scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: 0.15 }}
                >
                  <TbSparkles size={15} strokeWidth={2.5} />
                  Generate References (Free)
                </motion.div>
              </Link>

              <motion.a
                href="#arsenal"
                className="flex items-center justify-center gap-1.5 px-5 py-3 rounded-xl font-medium text-[13px] w-full sm:w-auto"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  color: "rgba(255,255,255,0.7)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  letterSpacing: "-0.01em",
                  fontFamily: "'DM Sans', sans-serif",
                  textDecoration: "none",
                }}
                whileHover={{ background: "rgba(255,255,255,0.09)", color: "white", borderColor: "rgba(255,255,255,0.18)" }}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.15 }}
              >
                See the Arsenal <TbArrowRight size={14} />
              </motion.a>
            </motion.div>

            {/* Social proof */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.65 }}
              className="mt-5 text-[10px] sm:text-[11px]"
              style={{ color: "rgba(255,255,255,0.2)", fontFamily: "ui-monospace, monospace" }}
            >
              Free forever · No signup required · Harvard, APA, IEEE + more
            </motion.p>
          </div>

          {/* ── Floating Mac Window ── */}
          <motion.div
            initial={{ opacity: 0, y: 32, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-sm sm:max-w-md mx-auto lg:mx-0"
          >
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
            >
              <ReferencerMock />
            </motion.div>
            {/* Glow under window */}
            <div
              className="absolute -bottom-8 left-1/2 -translate-x-1/2 pointer-events-none"
              style={{
                width: "70%", height: 60,
                background: "radial-gradient(ellipse, rgba(74,222,128,0.12) 0%, transparent 70%)",
                filter: "blur(20px)",
              }}
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}