import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";

interface PolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  body: string;
}

export default function PolicyModal({
  isOpen,
  onClose,
  title,
  body,
}: PolicyModalProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen ? (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 py-8 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          role="presentation"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="policy-title"
            className="relative w-full max-w-2xl rounded-2xl border border-white/10 bg-[#0f0f10] p-6 shadow-[0_30px_90px_rgba(0,0,0,0.55)] sm:p-8"
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute right-4 top-4 rounded-full border border-white/10 bg-white/5 p-2 text-xl text-[#a1a1aa] transition hover:border-[#22c55e]/40 hover:text-[#22c55e]"
              aria-label="Close policy modal"
            >
              ×
            </button>

            <div className="pr-10">
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.24em] text-[#22c55e]">
                Legal Information
              </p>
              <h2
                id="policy-title"
                className="mt-2 text-2xl font-semibold text-white sm:text-3xl"
              >
                {title}
              </h2>
            </div>

            <div className="mt-6 text-sm leading-8 text-[#a1a1aa] sm:text-[0.95rem]">
              <p className="whitespace-pre-line">{body}</p>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
