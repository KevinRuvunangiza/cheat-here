import { motion } from "framer-motion";
import { TbBrandGithub } from "react-icons/tb";

export default function Footer() {
  return (
    <footer
      className="px-6 lg:px-12 py-10"
      style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
    >
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span
            className="font-bold text-[20px] text-white"
            style={{
              letterSpacing: "-0.02em",
              fontFamily: "'DM Mono', ui-monospace, monospace",
            }}
          >
            cheat<span style={{ color: "#4ade80" }}>here</span>
            <span style={{ color: "rgba(255,255,255,0.15)" }}>.</span>
          </span>
          <div className="w-px h-3.5" style={{ background: "rgba(255,255,255,0.1)" }} />
          <span
            className="text-[11px]"
            style={{
              color: "rgba(255,255,255,0.2)",
              fontFamily: "ui-monospace, monospace",
            }}
          >
            Built for the students who refuse to lose.
          </span>
        </div>

        <div className="flex items-center gap-5">
          <motion.a
            href="#"
            aria-label="GitHub"
            style={{ color: "rgba(255,255,255,0.25)" }}
            whileHover={{ color: "rgba(255,255,255,0.6)" }}
            transition={{ duration: 0.15 }}
          >
            {/* <TbBrandGithub size={16} /> */}
          </motion.a>
          <span
            className="text-[11px]"
            style={{
              color: "rgba(255,255,255,0.15)",
              fontFamily: "ui-monospace, monospace",
            }}
          >
            © {new Date().getFullYear()} Monolith.
          </span>
        </div>
      </div>
    </footer>
  );
}