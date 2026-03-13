import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  TbChevronDown,
  TbClipboardList,
  TbCopy,
  TbCloud,
  TbLock,
} from "react-icons/tb";
import { useReferencer } from "../hooks/useReferencer";
import DynamicForm from "./DynamicForm";
import CitationCard from "./CitationCard";
import MagicSearchBar from "./MagicSearchBar";
import SaveListButton from "./SaveListButton";
import GuestNudgeModal from "../../../components/modals/GuestNudgeModal";
import AuthModal from "../../../components/modals/AuthModal";

function TrafficLights() {
  return (
    <div className="flex items-center gap-1.5">
      <div className="w-3 h-3 rounded-full" style={{ background: "#ff5f57" }} />
      <div className="w-3 h-3 rounded-full" style={{ background: "#febc2e" }} />
      <div className="w-3 h-3 rounded-full" style={{ background: "#28c840" }} />
    </div>
  );
}

export default function ReferencerWindow() {
  const {
    selectedStyle, selectedType, formData, citations,
    isFormVisible, error, copiedId, showNudge,
    isLoggedIn, sourceTypes: _sourceTypes,
    setSelectedStyle, setError,
    handleTypeChange, handleFieldChange, handleGenerate,
    handleDelete, handleCopy, handleCopyInline, handleCopyAll,
    handleMagicResult, loadCitationsFromList,
    toggleForm, dismissNudge,
  } = useReferencer();

  // Auth modal state — opened from the nudge modal CTAs
  const [authOpen, setAuthOpen] = useState(false);
  const [authTab,  setAuthTab]  = useState<"signin" | "signup">("signup");

  const openAuth = (tab: "signin" | "signup") => {
    dismissNudge();
    setAuthTab(tab);
    setAuthOpen(true);
  };

  // Listen for load_list event dispatched by ReferencerPage when
  // navigating back from the dashboard with a list to edit.
  useEffect(() => {
    const handler = (e: Event) => {
      const { citations: raw } = (e as CustomEvent<{ citations: unknown[] }>).detail;
      if (Array.isArray(raw)) loadCitationsFromList(raw as Parameters<typeof loadCitationsFromList>[0]);
    };
    window.addEventListener("cheathere:load_list", handler);
    return () => window.removeEventListener("cheathere:load_list", handler);
  }, [loadCitationsFromList]);

  return (
    <>
      <div
        className="w-full rounded-xl sm:rounded-2xl overflow-hidden"
        style={{
          background: "rgba(12, 12, 16, 0.9)",
          backdropFilter: "blur(24px)",
          WebkitBackdropFilter: "blur(24px)",
          border: "1px solid rgba(255,255,255,0.08)",
          boxShadow: "0 0 0 1px rgba(0,0,0,0.5), 0 32px 64px rgba(0,0,0,0.6), 0 8px 24px rgba(0,0,0,0.4)",
          fontFamily: "'DM Sans', sans-serif",
        }}
      >
        {/* ── Titlebar ── */}
        <div
          className="flex items-center px-3 sm:px-4 h-10 gap-3"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.06)", background: "rgba(255,255,255,0.02)" }}
        >
          <TrafficLights />
          <span
            className="text-[10px] sm:text-[11px] font-medium mx-auto truncate"
            style={{ color: "rgba(255,255,255,0.25)", fontFamily: "ui-monospace, monospace", letterSpacing: "0.02em" }}
          >
            referencer — {selectedStyle.toLowerCase().replace("_", "-")}
          </span>

          {/* Auth indicator */}
          <div className="flex-shrink-0">
            {isLoggedIn ? (
              <TbCloud size={13} style={{ color: "rgba(74,222,128,0.5)" }} title="Signed in — save your list with the button below" />
            ) : (
              <TbLock size={13} style={{ color: "rgba(255,255,255,0.12)" }} title="Sign in to save your reference lists" />
            )}
          </div>
        </div>

        {/* ── Body ── */}
        <div className="p-3 sm:p-4 space-y-3">

          {/* Magic search bar */}
          <MagicSearchBar
            onSuccess={(formData, detectedType) => handleMagicResult(formData, detectedType)}
            onError={(msg) => setError(msg)}
          />

          {/* Toggle form button */}
          <motion.button
            onClick={toggleForm}
            className="w-full flex items-center justify-between px-3 sm:px-3.5 h-9 rounded-xl text-[12px] font-medium"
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
            <motion.span animate={{ rotate: isFormVisible ? 180 : 0 }} transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}>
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
                <div className="p-3 sm:p-4 rounded-xl space-y-4" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}>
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

          {/* Copy All / Save bar */}
          <AnimatePresence>
            {citations.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="flex items-center justify-between px-3 sm:px-3.5 py-2 rounded-xl gap-2"
                style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}
              >
                {/* Left: count */}
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="text-[10px] sm:text-[11px] truncate"
                    style={{ color: "rgba(255,255,255,0.25)", fontFamily: "ui-monospace, monospace" }}
                  >
                    {citations.length} ref{citations.length !== 1 ? "s" : ""} · sorted A–Z on copy
                  </span>
                  {isLoggedIn && (
                    <span
                      className="hidden sm:flex items-center gap-1 text-[9px] font-semibold uppercase px-1.5 py-0.5 rounded-full flex-shrink-0"
                      style={{ background: "rgba(74,222,128,0.08)", color: "rgba(74,222,128,0.5)", border: "1px solid rgba(74,222,128,0.15)", fontFamily: "ui-monospace, monospace", letterSpacing: "0.06em" }}
                    >
                      <TbCloud size={9} /> saved
                    </span>
                  )}
                </div>

                {/* Right: Save List + Copy All */}
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <SaveListButton citations={citations} activeStyle={selectedStyle} />

                  <motion.button
                    onClick={handleCopyAll}
                    className="flex items-center gap-1.5 px-3 h-7 rounded-lg text-[11px] font-semibold flex-shrink-0"
                    style={{
                      background: copiedId === -999 ? "rgba(74,222,128,0.15)" : "rgba(255,255,255,0.06)",
                      color:      copiedId === -999 ? "#4ade80" : "rgba(255,255,255,0.5)",
                      border: `1px solid ${copiedId === -999 ? "rgba(74,222,128,0.25)" : "rgba(255,255,255,0.08)"}`,
                      fontFamily: "'DM Sans', sans-serif",
                      transition: "all 0.15s ease",
                    }}
                    whileHover={{ background: "rgba(74,222,128,0.1)", color: "#4ade80", borderColor: "rgba(74,222,128,0.2)" }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ duration: 0.12 }}
                  >
                    {copiedId === -999 ? <>✓ Copied!</> : <><TbCopy size={12} strokeWidth={2} />Copy All</>}
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Empty state / Citations list */}
          <AnimatePresence mode="popLayout">
            {citations.length === 0 && !isFormVisible && (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-8 sm:py-10 gap-3"
              >
                <>
                  <span className="text-2xl">📋</span>
                  <p
                    className="text-[12px] text-center"
                    style={{ color: "rgba(255,255,255,0.2)", fontFamily: "ui-monospace, monospace" }}
                  >
                    No references yet.
                    <br />
                    Paste a URL, DOI, or ISBN above to get started.
                  </p>

                  {!isLoggedIn && (
                    <motion.div
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3, duration: 0.3 }}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg mt-1"
                      style={{ background: "rgba(74,222,128,0.05)", border: "1px solid rgba(74,222,128,0.1)" }}
                    >
                      <TbCloud size={12} style={{ color: "rgba(74,222,128,0.5)", flexShrink: 0 }} />
                      <p className="text-[11px]" style={{ color: "rgba(255,255,255,0.3)", fontFamily: "ui-monospace, monospace" }}>
                        Sign in to save your reference lists across sessions
                      </p>
                    </motion.div>
                  )}
                </>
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

      {/* Guest nudge modal — shown on 2nd reference for unauthenticated users */}
      <GuestNudgeModal
        isOpen={showNudge}
        trigger="second_reference"
        onClose={dismissNudge}
        onSignUp={() => openAuth("signup")}
        onSignIn={() => openAuth("signin")}
      />

      {/* Auth modal — opened from the nudge modal CTAs */}
      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        defaultTab={authTab}
      />
    </>
  );
}