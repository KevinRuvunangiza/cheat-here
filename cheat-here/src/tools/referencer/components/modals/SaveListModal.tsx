import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TbX, TbLoader2, TbCheck, TbAlertTriangle, TbDeviceFloppy } from "react-icons/tb";
import GuestNudgeModal from "../../../../components/modals/GuestNudgeModal";
import type { SaveStatus } from "../../hooks/useSaveReferencerList";

interface SaveListModalProps {
  isOpen:        boolean;
  onClose:       () => void;
  isLoggedIn:    boolean;
  citationCount: number;
  onSignIn:      () => void;
  onSignUp:      () => void;
  onSave:        (listName: string) => Promise<void>;
  saveStatus:    SaveStatus;
  onResetStatus: () => void;
}

function TitleBar({ onClose, label }: { onClose: () => void; label: string }) {
  return (
    <div className="flex items-center px-4 h-9 flex-shrink-0" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)", background: "rgba(255,255,255,0.02)" }}>
      <div className="flex items-center gap-1.5">
        <button onClick={onClose} className="w-3 h-3 rounded-full flex items-center justify-center group" style={{ background: "#ff5f57" }}>
          <TbX size={7} className="opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: "#7a1f1a" }} />
        </button>
        <div className="w-3 h-3 rounded-full" style={{ background: "#febc2e", opacity: 0.5 }} />
        <div className="w-3 h-3 rounded-full" style={{ background: "#28c840", opacity: 0.5 }} />
      </div>
      <span className="mx-auto text-[11px]" style={{ color: "rgba(255,255,255,0.2)", fontFamily: "ui-monospace, monospace", letterSpacing: "0.02em" }}>
        {label}
      </span>
    </div>
  );
}

function AuthView({ onClose, citationCount, onSave, saveStatus }: {
  onClose: () => void;
  citationCount: number;
  onSave: (name: string) => Promise<void>;
  saveStatus: SaveStatus;
}) {
  const defaultName = `My List — ${new Date().toLocaleDateString("en-ZA", { day: "numeric", month: "short" })}`;
  const [name, setName] = useState(defaultName);

  const isSaving  = saveStatus === "saving";
  const isSuccess = saveStatus === "success";
  const isError   = saveStatus === "error";

  if (isSuccess) {
    return (
      <>
        <TitleBar onClose={onClose} label="saved! ✓" />
        <motion.div
          initial={{ opacity: 0, scale: 0.93 }} animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="p-7 flex flex-col items-center text-center gap-4"
        >
          <motion.div
            initial={{ scale: 0.4 }} animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 280, damping: 18 }}
            className="w-14 h-14 rounded-2xl flex items-center justify-center"
            style={{ background: "rgba(74,222,128,0.12)", border: "1px solid rgba(74,222,128,0.25)" }}
          >
            <TbCheck size={28} style={{ color: "#4ade80" }} />
          </motion.div>
          <div>
            <p className="font-black text-white text-[18px] mb-1" style={{ fontFamily: "'DM Sans', sans-serif", letterSpacing: "-0.03em" }}>List saved!</p>
            <p className="text-[12px]" style={{ color: "rgba(255,255,255,0.35)", fontFamily: "ui-monospace, monospace" }}>
              {citationCount} reference{citationCount !== 1 ? "s" : ""} saved to your dashboard.
            </p>
          </div>
          <motion.button onClick={onClose} className="w-full h-10 rounded-xl text-[13px] font-semibold"
            style={{ background: "rgba(74,222,128,0.15)", color: "#4ade80", border: "1px solid rgba(74,222,128,0.2)", fontFamily: "'DM Sans', sans-serif" }}
            whileTap={{ scale: 0.97 }}>
            Done
          </motion.button>
        </motion.div>
      </>
    );
  }

  return (
    <>
      <TitleBar onClose={onClose} label="save-list.cheathere" />
      <div className="p-6 sm:p-7 space-y-5">
        <div>
          <h2 className="font-black text-white text-[18px] mb-1" style={{ fontFamily: "'DM Sans', sans-serif", letterSpacing: "-0.03em" }}>Save to Dashboard</h2>
          <p className="text-[12px]" style={{ color: "rgba(255,255,255,0.35)", fontFamily: "'DM Sans', sans-serif" }}>
            {citationCount} reference{citationCount !== 1 ? "s" : ""} will be saved as a new list.
          </p>
        </div>

        <div className="flex items-center gap-2.5 px-3.5 h-11 rounded-xl"
          style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)" }}>
          <input
            type="text" value={name} onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && name.trim()) void onSave(name.trim()); }}
            placeholder="e.g. ENG2024 Essay — Week 3"
            maxLength={80} disabled={isSaving} autoFocus
            className="flex-1 bg-transparent text-[13px] outline-none placeholder:text-[rgba(255,255,255,0.18)]"
            style={{ color: "rgba(255,255,255,0.85)", fontFamily: "'DM Sans', sans-serif" }}
          />
          <span className="text-[10px] flex-shrink-0" style={{ color: "rgba(255,255,255,0.15)", fontFamily: "ui-monospace, monospace" }}>
            {name.length}/80
          </span>
        </div>

        <AnimatePresence>
          {isError && (
            <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="flex items-center gap-2 px-3 py-2.5 rounded-xl"
              style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.18)" }}>
              <TbAlertTriangle size={13} style={{ color: "rgba(252,165,165,0.9)", flexShrink: 0 }} />
              <p className="text-[11px]" style={{ color: "rgba(252,165,165,0.85)", fontFamily: "ui-monospace, monospace" }}>
                Something went wrong. Check your connection and try again.
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex gap-2.5">
          <button onClick={onClose} className="flex-1 h-10 rounded-xl text-[12px] font-medium"
            style={{ background: "rgba(255,255,255,0.05)", color: "rgba(255,255,255,0.45)", border: "1px solid rgba(255,255,255,0.08)", fontFamily: "'DM Sans', sans-serif" }}>
            Cancel
          </button>
          <motion.button
            onClick={() => name.trim() && void onSave(name.trim())}
            disabled={!name.trim() || isSaving}
            className="flex-1 h-10 rounded-xl text-[13px] font-semibold flex items-center justify-center gap-1.5"
            style={{
              background: name.trim() ? "#4ade80" : "rgba(74,222,128,0.07)",
              color:      name.trim() ? "#030a05" : "rgba(74,222,128,0.25)",
              fontFamily: "'DM Sans', sans-serif", letterSpacing: "-0.01em",
              cursor: name.trim() && !isSaving ? "pointer" : "not-allowed",
              transition: "all 0.15s ease",
            }}
            whileTap={name.trim() && !isSaving ? { scale: 0.97 } : {}}
          >
            {isSaving
              ? <motion.span animate={{ rotate: 360 }} transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}><TbLoader2 size={15} /></motion.span>
              : <><TbDeviceFloppy size={14} /> Save List</>
            }
          </motion.button>
        </div>
      </div>
    </>
  );
}

// ─── Root ─────────────────────────────────────────────────────────────────────

export default function SaveListModal({
  isOpen, onClose, isLoggedIn, citationCount,
  onSignIn, onSignUp, onSave, saveStatus, onResetStatus,
}: SaveListModalProps) {
  useEffect(() => { if (isOpen) onResetStatus(); }, [isOpen]); // eslint-disable-line
  useEffect(() => {
    if (saveStatus === "success") {
      const t = setTimeout(onClose, 2800);
      return () => clearTimeout(t);
    }
  }, [saveStatus, onClose]);

  // Guest path — reuse GuestNudgeModal, no duplication
  if (!isLoggedIn) {
    return (
      <GuestNudgeModal
        isOpen={isOpen}
        trigger="save_button"
        onClose={onClose}
        onSignUp={onSignUp}
        onSignIn={onSignIn}
      />
    );
  }

  // Authenticated path
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key="slm-bg"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 z-[60]"
            style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(8px)" }}
          />
          <motion.div
            key="slm-panel"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0,  scale: 1    }}
            exit={{    opacity: 0, y: 24, scale: 0.96 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-0 bottom-0 sm:inset-0 z-[61] flex items-end sm:items-center justify-center sm:p-4 pointer-events-none"
          >
            <div
              className="w-full sm:max-w-sm rounded-t-3xl sm:rounded-2xl overflow-hidden pointer-events-auto"
              style={{ background: "rgba(11,11,15,0.99)", border: "1px solid rgba(255,255,255,0.09)", boxShadow: "0 0 0 1px rgba(0,0,0,0.6), 0 -8px 40px rgba(0,0,0,0.5), 0 32px 64px rgba(0,0,0,0.8)" }}
            >
              <div className="flex justify-center pt-3 pb-1 sm:hidden">
                <div className="w-10 h-1 rounded-full" style={{ background: "rgba(255,255,255,0.12)" }} />
              </div>
              <AuthView onClose={onClose} citationCount={citationCount} onSave={onSave} saveStatus={saveStatus} />
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}