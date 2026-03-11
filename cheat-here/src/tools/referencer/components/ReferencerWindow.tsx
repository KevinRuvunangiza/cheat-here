import { motion, AnimatePresence } from "framer-motion";
import {
  TbChevronDown,
  TbClipboardList,
  TbCopy,
} from "react-icons/tb";
import { useReferencer } from "../hooks/useReferencer";
import DynamicForm from "./DynamicForm";
import CitationCard from "./CitationCard";
import MagicSearchBar from "./MagicSearchBar";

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
    setError,
    handleTypeChange,
    handleFieldChange,
    handleGenerate,
    handleDelete,
    handleCopy,
    handleCopyInline,
    handleCopyAll,
    handleMagicResult,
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

        {/* Magic search bar — live */}
        <MagicSearchBar
          onSuccess={(formData, detectedType) => {
            handleMagicResult(formData, detectedType);
          }}
          onError={(msg) => {
            setError(msg);
          }}
        />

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

        {/* Copy All bar — only visible when there are citations */}
        <AnimatePresence>
          {citations.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="flex items-center justify-between px-3.5 py-2 rounded-xl"
              style={{
                background: "rgba(255,255,255,0.02)",
                border: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              <span
                className="text-[11px]"
                style={{
                  color: "rgba(255,255,255,0.25)",
                  fontFamily: "ui-monospace, monospace",
                }}
              >
                {citations.length} reference{citations.length !== 1 ? "s" : ""} · sorted A–Z on copy
              </span>

              <motion.button
                onClick={handleCopyAll}
                className="flex items-center gap-1.5 px-3 h-7 rounded-lg text-[11px] font-semibold"
                style={{
                  background:
                    copiedId === -999
                      ? "rgba(74,222,128,0.15)"
                      : "rgba(255,255,255,0.06)",
                  color:
                    copiedId === -999 ? "#4ade80" : "rgba(255,255,255,0.5)",
                  border: `1px solid ${
                    copiedId === -999
                      ? "rgba(74,222,128,0.25)"
                      : "rgba(255,255,255,0.08)"
                  }`,
                  fontFamily: "'DM Sans', sans-serif",
                  transition: "all 0.15s ease",
                }}
                whileHover={{
                  background: "rgba(74,222,128,0.1)",
                  color: "#4ade80",
                  borderColor: "rgba(74,222,128,0.2)",
                }}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.12 }}
              >
                {copiedId === -999 ? (
                  <>✓ Copied!</>
                ) : (
                  <>
                    <TbCopy size={12} strokeWidth={2} />
                    Copy All
                  </>
                )}
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>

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