import { motion } from "framer-motion";
import { TbCopy, TbCheck, TbTrash, TbBrackets } from "react-icons/tb";
import type { GeneratedCitation } from "../Types";

interface CitationCardProps {
  citation: GeneratedCitation;
  copiedId: number | null;
  onCopy: (c: GeneratedCitation) => void;
  onCopyInline: (c: GeneratedCitation) => void;
  onDelete: (id: number) => void;
}

export default function CitationCard({
  citation,
  copiedId,
  onCopy,
  onCopyInline,
  onDelete,
}: CitationCardProps) {
  const isCopied       = copiedId === citation.id;
  const isInlineCopied = copiedId === citation.id * -1;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -6, scale: 0.97 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-xl overflow-hidden"
      style={{
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(255,255,255,0.07)",
      }}
    >
      {/* Header row — wraps on very small screens */}
      <div
        className="flex flex-wrap items-center justify-between gap-y-2 px-3 sm:px-3.5 py-2"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
      >
        {/* Source type label */}
        <div className="flex items-center gap-2">
          <span className="text-[13px]">{citation.icon}</span>
          <span
            className="text-[10px] font-semibold uppercase"
            style={{
              color: "rgba(255,255,255,0.25)",
              fontFamily: "ui-monospace, monospace",
              letterSpacing: "0.08em",
            }}
          >
            {citation.type}
          </span>
        </div>

        {/* Actions — inline badge truncates gracefully */}
        <div className="flex items-center gap-1 ml-auto">
          {/* Inline citation */}
          <motion.button
            onClick={() => onCopyInline(citation)}
            className="flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-medium max-w-[120px] sm:max-w-none"
            style={{
              background: isInlineCopied ? "rgba(74,222,128,0.12)" : "rgba(255,255,255,0.04)",
              color: isInlineCopied ? "#4ade80" : "rgba(255,255,255,0.35)",
              border: `1px solid ${isInlineCopied ? "rgba(74,222,128,0.2)" : "rgba(255,255,255,0.07)"}`,
              fontFamily: "ui-monospace, monospace",
              transition: "all 0.15s ease",
              overflow: "hidden",
            }}
            whileTap={{ scale: 0.95 }}
            title="Copy inline citation"
          >
            <TbBrackets size={11} className="flex-shrink-0" />
            <span className="truncate">
              {isInlineCopied ? "Copied!" : citation.inlineCitation}
            </span>
          </motion.button>

          {/* Full copy */}
          <motion.button
            onClick={() => onCopy(citation)}
            className="w-7 h-7 rounded-md flex items-center justify-center flex-shrink-0"
            style={{
              background: isCopied ? "rgba(74,222,128,0.12)" : "rgba(255,255,255,0.04)",
              border: `1px solid ${isCopied ? "rgba(74,222,128,0.2)" : "rgba(255,255,255,0.07)"}`,
              color: isCopied ? "#4ade80" : "rgba(255,255,255,0.4)",
              transition: "all 0.15s ease",
            }}
            whileTap={{ scale: 0.92 }}
            title="Copy full reference"
          >
            {isCopied ? <TbCheck size={13} /> : <TbCopy size={13} />}
          </motion.button>

          {/* Delete */}
          <motion.button
            onClick={() => onDelete(citation.id)}
            className="w-7 h-7 rounded-md flex items-center justify-center flex-shrink-0"
            style={{
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.07)",
              color: "rgba(255,255,255,0.25)",
            }}
            whileHover={{ color: "rgba(239,68,68,0.8)", borderColor: "rgba(239,68,68,0.2)", background: "rgba(239,68,68,0.08)" }}
            whileTap={{ scale: 0.92 }}
            transition={{ duration: 0.12 }}
            title="Delete"
          >
            <TbTrash size={13} />
          </motion.button>
        </div>
      </div>

      {/* Citation body */}
      <div className="px-3 sm:px-3.5 py-3">
        <p
          className="text-[12px] leading-relaxed"
          style={{
            color: "rgba(255,255,255,0.65)",
            fontFamily: "'DM Sans', sans-serif",
          }}
          dangerouslySetInnerHTML={{ __html: citation.html }}
        />
      </div>
    </motion.div>
  );
}