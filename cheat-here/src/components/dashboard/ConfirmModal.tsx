import { motion, AnimatePresence } from "framer-motion";
import { TbAlertTriangle, TbLoader2, TbTrash } from "react-icons/tb";

interface ConfirmModalProps {
  isOpen:   boolean;
  onClose:  () => void;
  onConfirm: () => void;
  loading:  boolean;
  title:    string;
  subtitle: string;
  confirmLabel?: string;
}

export default function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  loading,
  title,
  subtitle,
  confirmLabel = "Delete",
}: ConfirmModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key="cm-bg"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={onClose}
            className="fixed inset-0 z-[70]"
            style={{ background: "rgba(0,0,0,0.65)", backdropFilter: "blur(6px)" }}
          />

          <motion.div
            key="cm-panel"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1,    y: 0  }}
            exit={{    opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-[71] flex items-center justify-center p-4 pointer-events-none"
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="confirm-modal-title"
              className="w-full max-w-sm rounded-2xl overflow-hidden pointer-events-auto"
              style={{
                background: "rgba(12,12,16,0.99)",
                border: "1px solid rgba(239,68,68,0.18)",
                boxShadow: "0 0 0 1px rgba(0,0,0,0.6), 0 24px 56px rgba(0,0,0,0.8)",
              }}
            >
              <div className="p-6 space-y-5">
                {/* Icon + text */}
                <div className="flex items-start gap-3.5">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
                    style={{
                      background: "rgba(239,68,68,0.1)",
                      border: "1px solid rgba(239,68,68,0.2)",
                    }}
                  >
                    <TbAlertTriangle size={18} style={{ color: "rgba(252,165,165,0.9)" }} />
                  </div>
                  <div>
                    <h2
                      id="confirm-modal-title"
                      className="font-black text-white text-[15px] mb-1"
                      style={{ fontFamily: "'DM Sans', sans-serif", letterSpacing: "-0.025em" }}
                    >
                      {title}
                    </h2>
                    <p className="text-[12px]" style={{ color: "rgba(255,255,255,0.4)", fontFamily: "'DM Sans', sans-serif", lineHeight: 1.5 }}>
                      {subtitle}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2.5">
                  <button
                    onClick={onClose}
                    className="flex-1 h-10 rounded-xl text-[12px] font-medium"
                    style={{
                      background: "rgba(255,255,255,0.05)",
                      color: "rgba(255,255,255,0.45)",
                      border: "1px solid rgba(255,255,255,0.08)",
                      fontFamily: "'DM Sans', sans-serif",
                    }}
                  >
                    Cancel
                  </button>

                  <motion.button
                    onClick={onConfirm}
                    disabled={loading}
                    className="flex-1 h-10 rounded-xl text-[13px] font-semibold flex items-center justify-center gap-1.5"
                    style={{
                      background: "rgba(239,68,68,0.85)",
                      color: "white",
                      fontFamily: "'DM Sans', sans-serif",
                      letterSpacing: "-0.01em",
                    }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ duration: 0.12 }}
                  >
                    {loading ? (
                      <motion.span animate={{ rotate: 360 }} transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}>
                        <TbLoader2 size={15} />
                      </motion.span>
                    ) : (
                      <><TbTrash size={14} />{confirmLabel}</>
                    )}
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}