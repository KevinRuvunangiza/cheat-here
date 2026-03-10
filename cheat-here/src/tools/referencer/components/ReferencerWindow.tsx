import { motion, AnimatePresence } from "framer-motion";
import {
  TbSearch,
  TbSparkles,
  TbChevronDown,
  TbChevronUp,
  TbClipboardList,
} from "react-icons/tb";
import { useReferencer } from "../hooks/useReferencer";
import DynamicForm from "./DynamicForm";
import CitationCard from "./CitationCard";

// ─── Mac Traffic Lights ───────────────────────────────────────────────────────

function TrafficLights() {
  return (
    <div className="flex items-center gap-1.5">
      <div className="w-3 h-3 rounded-full" style={{ background: "#ff5f57" }} />
      <div className="w-3 h-3 rounded-full" style={{ background: "#febc2e" }} />
      <div className="w-3 h-3 rounded-full" style={{ background: "#28c840" }} />
    </div>
  );
}

// ─── Magic Search Bar ─────────────────────────────────────────────────────────

function MagicSearchBar() {
  return (
    <div
      className="flex items-center gap-2 px-3 h-10 rounded-xl"
      style={{
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.08)",
      }}
    >
      <TbSearch size={14} style={{ color: "rgba(255,255,255,0.25)", flexShrink: 0 }} />
      <input
        type="text"
        placeholder="Paste a URL, ISBN, or Book Title to auto-generate..."
        className="flex-1 bg-transparent text-[12px] outline-none placeholder:text-[rgba(255,255,255,0.2)]"
        style={{
          color: "rgba(255,255,255,0.7)",
          fontFamily: "'DM Sans', sans-serif",
        }}
      />
      <motion.button
        className="flex items-center gap-1.5 px-3 h-7 rounded-lg text-[11px] font-semibold flex-shrink-0"
        style={{
          background: "rgba(255,255,255,0.08)",
          color: "rgba(255,255,255,0.5)",
          border: "1px solid rgba(255,255,255,0.1)",
          fontFamily: "'DM Sans', sans-serif",
          letterSpacing: "-0.01em",
          cursor: "not-allowed",
        }}
        title="Auto-generate coming soon"
      >
        <TbSparkles size={11} />
        Auto
      </motion.button>
    </div>
  );
}

// ─── Window ───────────────────────────────────────────────────────────────────

export default function ReferencerWindow() {
  const {
    selectedStyle,
    selectedType,
    formData,
    citations,
    isFormVisible,
    error,
    copiedId,
    sourceTypes: _sourceTypes,
    setSelectedStyle,
    handleTypeChange,
    handleFieldChange,
    handleGenerate,
    handleDelete,
    handleCopy,
    handleCopyInline,
    toggleForm,
  } = useReferencer();

  return (
    <div
      className="w-full max-w-2xl mx-auto rounded-2xl overflow-hidden"
      style={{
        background: "rgba(12, 12, 16, 0.9)",
        backdropFilter: "blur(24px)",
        WebkitBackdropFilter: "blur(24px)",
        border: "1px solid rgba(255,255,255,0.08)",
        boxShadow:
          "0 0 0 1px rgba(0,0,0,0.5), 0 32px 64px rgba(0,0,0,0.6), 0 8px 24px rgba(0,0,0,0.4)",
        fontFamily: "'DM Sans', sans-serif",
      }}
    >
      {/* ── Titlebar ── */}
      <div
        className="flex items-center px-4 h-10 gap-3"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.06)", background: "rgba(255,255,255,0.02)" }}
      >
        <TrafficLights />
        <span
          className="text-[11px] font-medium mx-auto"
          style={{
            color: "rgba(255,255,255,0.25)",
            fontFamily: "ui-monospace, monospace",
            letterSpacing: "0.02em",
          }}
        >
          referencer — {selectedStyle.toLowerCase().replace("_", "-")}
        </span>
      </div>

      {/* ── Body ── */}
      <div className="p-4 space-y-3">

        {/* Magic search bar */}
        <MagicSearchBar />

        {/* Toggle form button */}
        <motion.button
          onClick={toggleForm}
          className="w-full flex items-center justify-between px-3.5 h-9 rounded-xl text-[12px] font-medium"
          style={{
            background: isFormVisible ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.03)",
            border: `1px solid ${isFormVisible ? "rgba(255,255,255,0.1)" : "rgba(255,255,255,0.06)"}`,
            color: isFormVisible ? "rgba(255,255,255,0.7)" : "rgba(255,255,255,0.4)",
            transition: "all 0.15s ease",
          }}
          whileTap={{ scale: 0.99 }}
        >
          <div className="flex items-center gap-2">
            <TbClipboardList size={14} />
            <span>Manual Reference Form</span>
          </div>
          <motion.span
            animate={{ rotate: isFormVisible ? 180 : 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            <TbChevronDown size={14} />
          </motion.span>
        </motion.button>

        {/* Collapsible form */}
        <AnimatePresence initial={false}>
          {isFormVisible && (
            <motion.div
              key="form"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              style={{ overflow: "hidden" }}
            >
              <div
                className="p-4 rounded-xl space-y-4"
                style={{
                  background: "rgba(255,255,255,0.02)",
                  border: "1px solid rgba(255,255,255,0.06)",
                }}
              >
                <DynamicForm
                  selectedStyle={selectedStyle}
                  selectedType={selectedType}
                  formData={formData}
                  onStyleChange={setSelectedStyle}
                  onTypeChange={handleTypeChange}
                  onFieldChange={handleFieldChange}
                  onGenerate={handleGenerate}
                  error={error}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Citation output list ── */}
        <AnimatePresence mode="popLayout">
          {citations.length === 0 && !isFormVisible && (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-10 gap-2"
            >
              <span className="text-2xl">📋</span>
              <p
                className="text-[12px] text-center"
                style={{ color: "rgba(255,255,255,0.2)", fontFamily: "ui-monospace, monospace" }}
              >
                No references yet.
                <br />
                Open the form above to generate one.
              </p>
            </motion.div>
          )}

          {citations.map((citation) => (
            <CitationCard
              key={citation.id}
              citation={citation}
              copiedId={copiedId}
              onCopy={handleCopy}
              onCopyInline={handleCopyInline}
              onDelete={handleDelete}
            />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}