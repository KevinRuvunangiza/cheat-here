import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TbDeviceFloppy, TbCheck, TbArrowRight } from "react-icons/tb";
import { useAuth } from "../../../context/AuthContext";
import { posthog } from "../../../lib/posthog";
import type { GeneratedCitation, StyleKey } from "../Types";
import { useSaveReferenceList } from "../hooks/useSaveReferencerList";
import SaveListModal from "./modals/SaveListModal";
import AuthModal from "../../../components/modals/AuthModal";

interface SaveListButtonProps {
  citations:   GeneratedCitation[];
  activeStyle: StyleKey;
}

export default function SaveListButton({ citations, activeStyle }: SaveListButtonProps) {
  const { user } = useAuth();
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authTab,       setAuthTab]       = useState<"signin" | "signup">("signup");

  const { status, save, reset } = useSaveReferenceList();

  const isEmpty   = citations.length === 0;
  const isSuccess = status === "success";

  const handleOpen = () => {
    if (isEmpty) return;
    posthog.capture("List_Save_Started", { citation_count: citations.length, is_logged_in: !!user });
    setSaveModalOpen(true);
  };

  const handleSave = useCallback(async (listName: string) => {
    if (!user) return;
    await save({ userId: user.id, listName, citations, style: activeStyle });
  }, [user, citations, activeStyle, save]);

  const openAuth = (tab: "signin" | "signup") => {
    setSaveModalOpen(false);
    setAuthTab(tab);
    setAuthModalOpen(true);
  };

  return (
    <>
      <AnimatePresence mode="wait">
        {isSuccess ? (
          // ── Success state — compact green pill ──────────────────────────────
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1    }}
            exit={{    opacity: 0, scale: 0.92 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center gap-1.5 px-3 h-8 rounded-lg text-[12px] font-semibold"
            style={{
              background: "rgba(74,222,128,0.15)",
              color:      "#4ade80",
              border:     "1px solid rgba(74,222,128,0.25)",
              fontFamily: "'DM Sans', sans-serif",
            }}
          >
            <TbCheck size={13} strokeWidth={2.5} /> Saved to Dashboard!
          </motion.div>

        ) : isEmpty ? (
          // ── No refs yet — ghost disabled pill ───────────────────────────────
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{    opacity: 0 }}
            className="flex items-center gap-1.5 px-3 h-8 rounded-lg text-[11px] font-semibold"
            style={{
              background: "rgba(255,255,255,0.03)",
              color:      "rgba(255,255,255,0.2)",
              border:     "1px solid rgba(255,255,255,0.06)",
              fontFamily: "'DM Sans', sans-serif",
              cursor:     "not-allowed",
            }}
          >
            <TbDeviceFloppy size={12} /> Save List
          </motion.div>

        ) : (
          // ── Has refs — prominent glowing CTA ────────────────────────────────
          <motion.button
            key="active"
            onClick={handleOpen}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1    }}
            exit={{    opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex items-center gap-1.5 px-3.5 h-8 rounded-lg text-[12px] font-bold overflow-hidden"
            style={{
              background:    "#4ade80",
              color:         "#030a05",
              fontFamily:    "'DM Sans', sans-serif",
              letterSpacing: "-0.01em",
              boxShadow:     "0 0 16px rgba(74,222,128,0.35), 0 0 0 1px rgba(74,222,128,0.5)",
            }}
            whileHover={{
              boxShadow: "0 0 28px rgba(74,222,128,0.55), 0 0 0 1px rgba(74,222,128,0.7)",
              scale: 1.02,
            }}
            whileTap={{ scale: 0.97 }}
          >
            {/* Animated shimmer sweep */}
            <motion.span
              className="absolute inset-0 pointer-events-none"
              style={{
                background: "linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.25) 50%, transparent 60%)",
                backgroundSize: "200% 100%",
              }}
              animate={{ backgroundPosition: ["200% 0", "-200% 0"] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: "linear", repeatDelay: 1 }}
            />
            <TbDeviceFloppy size={13} strokeWidth={2.5} />
            Save List
            <TbArrowRight size={12} strokeWidth={2.5} />
          </motion.button>
        )}
      </AnimatePresence>

      <SaveListModal
        isOpen={saveModalOpen}
        onClose={() => setSaveModalOpen(false)}
        isLoggedIn={!!user}
        citationCount={citations.length}
        onSignIn={() => openAuth("signin")}
        onSignUp={() => openAuth("signup")}
        onSave={handleSave}
        saveStatus={status}
        onResetStatus={reset}
      />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        defaultTab={authTab}
      />
    </>
  );
}