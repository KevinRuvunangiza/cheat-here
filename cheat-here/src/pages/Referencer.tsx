import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import  ReferencerWindow  from "../tools/referencer/components/ReferencerWindow";
import SEO from "../components/SEO";

export default function ReferencerPage() {
  // The dashboard's "Load into Referencer" button writes a payload here.
  // We read it once on mount and clear it immediately so it never fires twice.
  const loadHandled = useRef(false);

  useEffect(() => {
    if (loadHandled.current) return;
    const raw = sessionStorage.getItem("cheathere_load_list");
    if (raw) {
      sessionStorage.removeItem("cheathere_load_list");
      loadHandled.current = true;
      // ReferencerWindow listens to this custom event to hydrate its state.
      try {
        const payload = JSON.parse(raw) as { listId: string; listName: string; citations: unknown[] };
        window.dispatchEvent(new CustomEvent("cheathere:load_list", { detail: payload }));
      } catch { /* ignore malformed payload */ }
    }
  }, []);

  return (
    <section className="relative min-h-screen pt-20 sm:pt-24 pb-16 sm:pb-20 px-4 sm:px-6">
      <SEO
        title="Free Harvard Referencing Generator"
        description="Generate perfect IIE Harvard, APA, MLA & Chicago citations instantly. Paste a URL, DOI, ISBN or YouTube link — done in seconds. 100% free, no account needed."
        canonicalUrl="https://cheathere.co.za/referencer"
      />
      {/* Background glow */}
      <div
        className="absolute pointer-events-none"
        style={{ top: "5%", left: "50%", transform: "translateX(-50%)", width: 700, height: 300, background: "radial-gradient(ellipse, rgba(74,222,128,0.05) 0%, transparent 70%)", filter: "blur(50px)" }}
      />

      <div className="relative max-w-3xl mx-auto">
        {/* Page header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="mb-6 sm:mb-8 text-center"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-4" style={{ background: "rgba(74,222,128,0.08)", border: "1px solid rgba(74,222,128,0.18)" }}>
            <div className="w-1.5 h-1.5 rounded-full" style={{ background: "#4ade80", boxShadow: "0 0 6px #4ade80" }} />
            <span className="text-[11px] font-semibold uppercase" style={{ color: "#4ade80", letterSpacing: "0.12em", fontFamily: "ui-monospace, monospace" }}>
              Live · 100% Free
            </span>
          </div>

          <h1 className="font-black text-white mb-3" style={{ fontSize: "clamp(28px, 6vw, 56px)", letterSpacing: "-0.04em", fontFamily: "'DM Sans', sans-serif" }}>
            The Referencer
          </h1>
          <p className="text-[14px] sm:text-[15px] max-w-sm sm:max-w-md mx-auto px-2" style={{ color: "rgba(255,255,255,0.35)", fontFamily: "'DM Sans', sans-serif", lineHeight: 1.6 }}>
            Instant, flawless citations. Harvard, APA, IEEE — formatted perfectly
            before your lecturer even opens the doc.
          </p>
        </motion.div>

        {/* The tool itself */}
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        >
          <ReferencerWindow />
        </motion.div>
      </div>
    </section>
  );
}