import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TbX, TbLoader2, TbCheck } from "react-icons/tb";

// ─── Types ────────────────────────────────────────────────────────────────────

interface EditListModalProps {
  isOpen:       boolean;
  onClose:      () => void;
  /** Resolve when done — parent handles the actual DB call */
  onConfirm:    (name: string) => Promise<void>;
  initialName?: string;
  mode:         "create" | "rename";
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function EditListModal({
  isOpen,
  onClose,
  onConfirm,
  initialName = "",
  mode,
}: EditListModalProps) {
  const [name,    setName]    = useState(initialName);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Reset + focus on every open
  useEffect(() => {
    if (isOpen) {
      setName(initialName);
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [isOpen, initialName]);

  const handleConfirm = async () => {
    if (!name.trim() || loading) return;
    setLoading(true);
    await onConfirm(name.trim());
    setLoading(false);
    onClose();
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter")  handleConfirm();
    if (e.key === "Escape") onClose();
  };

  const canSubmit = name.trim().length > 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="el-bg"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={onClose}
            className="fixed inset-0 z-[70]"
            style={{ background: "rgba(0,0,0,0.65)", backdropFilter: "blur(6px)" }}
          />

          {/* Panel */}
          <motion.div
            key="el-panel"
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1,    y: 0  }}
            exit={{    opacity: 0, scale: 0.96, y: 14 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-[71] flex items-center justify-center p-4 pointer-events-none"
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label={mode === "create" ? "Create List" : "Rename List"}
              className="w-full max-w-sm rounded-2xl overflow-hidden pointer-events-auto"
              style={{
                background: "rgba(12,12,16,0.99)",
                border: "1px solid rgba(255,255,255,0.09)",
                boxShadow: "0 0 0 1px rgba(0,0,0,0.6), 0 32px 64px rgba(0,0,0,0.8)",
              }}
              onKeyDown={handleKey}
            >
              {/* Mac titlebar */}
              <div
                className="flex items-center px-4 h-9"
                style={{ borderBottom: "1px solid rgba(255,255,255,0.06)", background: "rgba(255,255,255,0.02)" }}
              >
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={onClose}
                    className="w-3 h-3 rounded-full flex items-center justify-center group"
                    style={{ background: "#ff5f57" }}
                  >
                    <TbX size={7} className="opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: "#7a1f1a" }} />
                  </button>
                  <div className="w-3 h-3 rounded-full" style={{ background: "#febc2e", opacity: 0.5 }} />
                  <div className="w-3 h-3 rounded-full" style={{ background: "#28c840", opacity: 0.5 }} />
                </div>
                <span
                  className="mx-auto text-[11px]"
                  style={{ color: "rgba(255,255,255,0.2)", fontFamily: "ui-monospace, monospace", letterSpacing: "0.02em" }}
                >
                  {mode === "create" ? "new-list.cheathere" : "rename.cheathere"}
                </span>
              </div>

              {/* Body */}
              <div className="p-6 space-y-5">
                <div>
                  <h2
                    className="font-black text-white text-[18px] mb-1"
                    style={{ fontFamily: "'DM Sans', sans-serif", letterSpacing: "-0.03em" }}
                  >
                    {mode === "create" ? "New reference list" : "Rename list"}
                  </h2>
                  <p className="text-[12px]" style={{ color: "rgba(255,255,255,0.3)", fontFamily: "'DM Sans', sans-serif" }}>
                    {mode === "create"
                      ? "Give it a name — you can always rename it later."
                      : "What should this list be called?"}
                  </p>
                </div>

                {/* Input */}
                <div
                  className="flex items-center gap-2.5 px-3.5 h-11 rounded-xl"
                  style={{
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    transition: "border-color 0.15s ease",
                  }}
                >
                  <input
                    ref={inputRef}
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. ENG2024 Essay — Week 3"
                    maxLength={80}
                    disabled={loading}
                    className="flex-1 bg-transparent text-[13px] outline-none placeholder:text-[rgba(255,255,255,0.18)]"
                    style={{ color: "rgba(255,255,255,0.85)", fontFamily: "'DM Sans', sans-serif" }}
                  />
                  <span
                    className="text-[10px] flex-shrink-0"
                    style={{ color: "rgba(255,255,255,0.15)", fontFamily: "ui-monospace, monospace" }}
                  >
                    {name.length}/80
                  </span>
                </div>

                {/* Actions */}
                <div className="flex gap-2.5">
                  <button
                    onClick={onClose}
                    className="flex-1 h-10 rounded-xl text-[12px] font-medium transition-all"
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
                    onClick={handleConfirm}
                    disabled={!canSubmit || loading}
                    className="flex-1 h-10 rounded-xl text-[13px] font-semibold flex items-center justify-center gap-1.5"
                    style={{
                      background: canSubmit ? "#4ade80" : "rgba(74,222,128,0.07)",
                      color:      canSubmit ? "#030a05" : "rgba(74,222,128,0.25)",
                      fontFamily: "'DM Sans', sans-serif",
                      letterSpacing: "-0.01em",
                      cursor: canSubmit && !loading ? "pointer" : "not-allowed",
                      transition: "all 0.15s ease",
                    }}
                    whileTap={canSubmit && !loading ? { scale: 0.97 } : {}}
                  >
                    {loading ? (
                      <motion.span
                        animate={{ rotate: 360 }}
                        transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
                      >
                        <TbLoader2 size={15} />
                      </motion.span>
                    ) : (
                      <><TbCheck size={14} />{mode === "create" ? "Create" : "Save"}</>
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