import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TbX, TbArrowRight } from "react-icons/tb";
import { posthog } from "../../lib/posthog";

// ─── Types ────────────────────────────────────────────────────────────────────

interface GuestNudgeModalProps {
  isOpen:   boolean;
  trigger:  "second_reference" | "save_button";
  onClose:  () => void;
  onSignUp: () => void;
  onSignIn: () => void;
}

type DismissMethod = "x_button" | "backdrop" | "maybe_later";

// ─── Copy variants ────────────────────────────────────────────────────────────

const COPY = {
  second_reference: {
    bubble: "Nice work! Sign up free to save your references and never lose them.",
    sub:    "Takes 10 seconds. No credit card.",
  },
  save_button: {
    bubble: "Whoa there! You need an account to save this masterpiece.",
    sub:    "Free account. No credit card. Forever.",
  },
} as const;

const WIZARD = `∧＿∧`;

// ─── Component ────────────────────────────────────────────────────────────────

export default function GuestNudgeModal({
  isOpen, trigger, onClose, onSignUp, onSignIn,
}: GuestNudgeModalProps) {
  const copy = COPY[trigger];

  // ── DROP-OFF TRACKING ─────────────────────────────────────────────────────
  // Same pattern as AuthModal: track dismissal method on isOpen → false,
  // but suppress the event when the user clicked a CTA (conversion path).
  // CTA clicks set dismissMethodRef to null before calling onClose so the
  // useEffect knows not to fire a drop-off event.
  const dismissMethodRef = useRef<DismissMethod | null>(null);

  useEffect(() => {
    if (isOpen) {
      dismissMethodRef.current = null; // reset on each open
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) return;
    if (!dismissMethodRef.current) return; // CTA was clicked — not a drop-off

    posthog.capture("Nudge_Modal_Dismissed", { method: dismissMethodRef.current });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // ── Handlers ─────────────────────────────────────────────────────────────

  const dismiss = (method: DismissMethod) => {
    dismissMethodRef.current = method;
    onClose();
  };

  const handleSignUp = () => {
    // CTA click — set ref to null so the drop-off effect doesn't fire
    dismissMethodRef.current = null;
    posthog.capture("Nudge_CTA_Clicked", { cta: "sign_up" });
    onSignUp();
  };

  const handleSignIn = () => {
    dismissMethodRef.current = null;
    posthog.capture("Nudge_CTA_Clicked", { cta: "sign_in" });
    onSignIn();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop — click = drop-off */}
          <motion.div
            key="gnm-bg"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => dismiss("backdrop")}
            className="fixed inset-0 z-[60]"
            style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(8px)" }}
          />

          {/* Sheet on mobile, centered card on desktop */}
          <motion.div
            key="gnm-panel"
            initial={{ opacity: 0, y: 32, scale: 0.96 }}
            animate={{ opacity: 1, y: 0,  scale: 1    }}
            exit={{    opacity: 0, y: 32, scale: 0.96 }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-0 bottom-0 sm:inset-0 z-[61] flex items-end sm:items-center justify-center sm:p-4 pointer-events-none"
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Save your references"
              className="w-full sm:max-w-sm rounded-t-3xl sm:rounded-2xl overflow-hidden pointer-events-auto"
              style={{ background: "rgba(11,11,15,0.99)", border: "1px solid rgba(255,255,255,0.09)", boxShadow: "0 0 0 1px rgba(0,0,0,0.6), 0 -8px 40px rgba(0,0,0,0.5), 0 32px 64px rgba(0,0,0,0.8)" }}
            >
              {/* Mobile drag handle */}
              <div className="flex justify-center pt-3 pb-1 sm:hidden">
                <div className="w-10 h-1 rounded-full" style={{ background: "rgba(255,255,255,0.12)" }} />
              </div>

              {/* Mac titlebar — desktop */}
              <div className="hidden sm:flex items-center px-4 h-9" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)", background: "rgba(255,255,255,0.02)" }}>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => dismiss("x_button")}
                    className="w-3 h-3 rounded-full flex items-center justify-center group"
                    style={{ background: "#ff5f57" }}
                    aria-label="Close"
                  >
                    <TbX size={7} className="opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: "#7a1f1a" }} />
                  </button>
                  <div className="w-3 h-3 rounded-full" style={{ background: "#febc2e", opacity: 0.5 }} />
                  <div className="w-3 h-3 rounded-full" style={{ background: "#28c840", opacity: 0.5 }} />
                </div>
                <span className="mx-auto text-[11px]" style={{ color: "rgba(255,255,255,0.2)", fontFamily: "ui-monospace, monospace", letterSpacing: "0.02em" }}>
                  save.cheathere
                </span>
              </div>

              {/* Body */}
              <div className="p-6 sm:p-7 flex flex-col items-center text-center gap-5">

                {/* Speech bubble + wizard */}
                <div className="flex flex-col items-center gap-2">
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.93 }}
                    animate={{ opacity: 1, y: 0,  scale: 1    }}
                    transition={{ delay: 0.08, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="relative px-4 py-3 rounded-2xl rounded-bl-sm max-w-[260px]"
                    style={{ background: "rgba(74,222,128,0.1)", border: "1px solid rgba(74,222,128,0.22)" }}
                  >
                    <p className="text-[13px] font-semibold leading-snug" style={{ color: "rgba(255,255,255,0.85)", fontFamily: "'DM Sans', sans-serif" }}>
                      {copy.bubble}
                    </p>
                    <div
                      className="absolute -bottom-[7px] left-5 w-3 h-3 rotate-45"
                      style={{ background: "rgba(74,222,128,0.1)", borderRight: "1px solid rgba(74,222,128,0.22)", borderBottom: "1px solid rgba(74,222,128,0.22)" }}
                    />
                  </motion.div>

                  <motion.pre
                    initial={{ opacity: 0, scale: 0.82 }}
                    animate={{ opacity: 1, scale: 1    }}
                    transition={{ delay: 0.18, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    className="text-[15px] sm:text-[17px] leading-snug select-none mt-1"
                    style={{ fontFamily: "ui-monospace,'Courier New',monospace", color: "#4ade80", textShadow: "0 0 14px rgba(74,222,128,0.45)", letterSpacing: "0.04em" }}
                    aria-hidden="true"
                  >
                    {WIZARD}
                  </motion.pre>
                </div>

                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.28 }}
                  className="text-[12px]"
                  style={{ color: "rgba(255,255,255,0.3)", fontFamily: "ui-monospace, monospace" }}
                >
                  {copy.sub}
                </motion.p>

                {/* CTAs */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0  }}
                  transition={{ delay: 0.34, duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                  className="flex flex-col sm:flex-row gap-2.5 w-full"
                >
                  <motion.button
                    onClick={handleSignUp}
                    className="flex-1 flex items-center justify-center gap-2 h-11 rounded-xl text-[13px] font-semibold"
                    style={{ background: "#4ade80", color: "#030a05", fontFamily: "'DM Sans', sans-serif", letterSpacing: "-0.01em", boxShadow: "0 0 0 1px rgba(74,222,128,0.5)" }}
                    whileHover={{ boxShadow: "0 0 24px rgba(74,222,128,0.3), 0 0 0 1px rgba(74,222,128,0.6)" }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ duration: 0.15 }}
                  >
                    Create Free Account <TbArrowRight size={14} />
                  </motion.button>

                  <motion.button
                    onClick={handleSignIn}
                    className="flex-1 flex items-center justify-center gap-2 h-11 rounded-xl text-[13px] font-medium"
                    style={{ background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.7)", border: "1px solid rgba(255,255,255,0.1)", fontFamily: "'DM Sans', sans-serif" }}
                    whileHover={{ background: "rgba(255,255,255,0.1)", color: "white" }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ duration: 0.15 }}
                  >
                    Sign In
                  </motion.button>
                </motion.div>

                {/* Maybe later — explicit soft rejection */}
                <button
                  onClick={() => dismiss("maybe_later")}
                  className="text-[11px] transition-colors"
                  style={{ color: "rgba(255,255,255,0.2)", fontFamily: "ui-monospace, monospace", background: "none", border: "none", cursor: "pointer" }}
                  onMouseEnter={(e) => ((e.target as HTMLElement).style.color = "rgba(255,255,255,0.45)")}
                  onMouseLeave={(e) => ((e.target as HTMLElement).style.color = "rgba(255,255,255,0.2)")}
                >
                  maybe later
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}