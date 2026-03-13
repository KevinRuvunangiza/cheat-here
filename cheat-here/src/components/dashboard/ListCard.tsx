import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  TbDots, TbPencil, TbTrash, TbArrowRight, TbQuote,
} from "react-icons/tb";
import { fadeUp } from "../../animations/variants";
import type { ReferenceListSummary as ReferenceList } from "../../lib/referenceList";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-ZA", {
    day: "numeric", month: "short", year: "numeric",
  });
}

// ─── Component ────────────────────────────────────────────────────────────────

interface ListCardProps {
  list:     ReferenceList;
  index:    number;
  onOpen:   (l: ReferenceList) => void;
  onRename: (l: ReferenceList) => void;
  onDelete: (l: ReferenceList) => void;
}

export default function ListCard({
  list, index, onOpen, onRename, onDelete,
}: ListCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const count = list.citation_count ?? 0;

  return (
    <motion.div
      variants={fadeUp}
      custom={index * 0.07}
      className="relative rounded-2xl overflow-hidden group cursor-pointer"
      style={{
        background: "rgba(14,14,18,0.85)",
        border: "1px solid rgba(255,255,255,0.07)",
      }}
      whileHover={{
        borderColor: "rgba(255,255,255,0.14)",
        background: "rgba(18,18,24,0.95)",
      }}
      transition={{ duration: 0.18 }}
      onClick={() => onOpen(list)}
    >
      {/* Mac titlebar */}
      <div
        className="flex items-center gap-2 px-4 h-8 flex-shrink-0"
        style={{
          borderBottom: "1px solid rgba(255,255,255,0.05)",
          background: "rgba(255,255,255,0.015)",
        }}
      >
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full" style={{ background: "#ff5f57", opacity: 0.6 }} />
          <div className="w-2.5 h-2.5 rounded-full" style={{ background: "#febc2e", opacity: 0.6 }} />
          <div className="w-2.5 h-2.5 rounded-full" style={{ background: "#28c840", opacity: 0.6 }} />
        </div>
        <span
          className="ml-auto text-[10px]"
          style={{ color: "rgba(255,255,255,0.18)", fontFamily: "ui-monospace, monospace" }}
        >
          {fmtDate(list.updated_at)}
        </span>
      </div>

      {/* Body */}
      <div className="p-5">
        <div className="flex items-start justify-between gap-2 mb-4">
          {/* Icon */}
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{
              background: "rgba(74,222,128,0.08)",
              border: "1px solid rgba(74,222,128,0.15)",
            }}
          >
            <TbQuote size={16} style={{ color: "#4ade80" }} />
          </div>

          {/* Three-dot menu — stop propagation so click doesn't open list */}
          <div className="relative" onClick={(e) => e.stopPropagation()}>
            <motion.button
              onClick={() => setMenuOpen((p) => !p)}
              className="w-7 h-7 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-150"
              style={{
                background: "rgba(255,255,255,0.06)",
                color: "rgba(255,255,255,0.5)",
                border: "1px solid rgba(255,255,255,0.07)",
              }}
              whileTap={{ scale: 0.9 }}
              aria-label="List options"
            >
              <TbDots size={14} />
            </motion.button>

            <AnimatePresence>
              {menuOpen && (
                <>
                  {/* click-outside layer */}
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setMenuOpen(false)}
                  />
                  <motion.div
                    initial={{ opacity: 0, scale: 0.94, y: -4 }}
                    animate={{ opacity: 1, scale: 1,    y: 0  }}
                    exit={{    opacity: 0, scale: 0.94, y: -4 }}
                    transition={{ duration: 0.12, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute right-0 top-9 w-40 rounded-xl overflow-hidden z-20"
                    style={{
                      background: "rgba(14,14,18,0.98)",
                      border: "1px solid rgba(255,255,255,0.09)",
                      boxShadow: "0 8px 32px rgba(0,0,0,0.7)",
                    }}
                  >
                    <div className="p-1">
                      <MenuBtn
                        icon={<TbPencil size={13} />}
                        label="Rename"
                        onClick={() => { setMenuOpen(false); onRename(list); }}
                      />
                      <MenuBtn
                        icon={<TbTrash size={13} />}
                        label="Delete"
                        danger
                        onClick={() => { setMenuOpen(false); onDelete(list); }}
                      />
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Name */}
        <h3
          className="font-bold text-white text-[14px] mb-1.5 leading-snug"
          style={{
            fontFamily: "'DM Sans', sans-serif",
            letterSpacing: "-0.02em",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {list.name}
        </h3>

        <p className="text-[11px]" style={{ color: "rgba(255,255,255,0.28)", fontFamily: "ui-monospace, monospace" }}>
          {count} reference{count !== 1 ? "s" : ""}
        </p>

        {/* Open hint — appears on hover */}
        <div
          className="mt-4 flex items-center gap-1 text-[11px] font-semibold opacity-0 group-hover:opacity-100 transition-opacity duration-200"
          style={{ color: "#4ade80", fontFamily: "'DM Sans', sans-serif" }}
        >
          Open list <TbArrowRight size={12} />
        </div>
      </div>
    </motion.div>
  );
}

// ─── Tiny helper ─────────────────────────────────────────────────────────────

function MenuBtn({
  icon, label, onClick, danger = false,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <motion.button
      onClick={onClick}
      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[12px] text-left"
      style={{
        color: danger ? "rgba(252,165,165,0.8)" : "rgba(255,255,255,0.7)",
        fontFamily: "'DM Sans', sans-serif",
      }}
      whileHover={{
        background: danger ? "rgba(239,68,68,0.08)" : "rgba(255,255,255,0.06)",
        color: danger ? "rgba(252,165,165,1)" : "white",
      }}
      transition={{ duration: 0.1 }}
    >
      {icon} {label}
    </motion.button>
  );
}