import { useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TbSearch, TbSparkles, TbX, TbLoader2 } from "react-icons/tb";
import { useMagicSearch } from "../hooks/useMagicSearch";
import type { CitationFormData, SourceType } from "../Types";

interface MagicSearchBarProps {
  onSuccess: (formData: CitationFormData, detectedType: SourceType) => void;
  onError: (message: string) => void;
}

export default function MagicSearchBar({ onSuccess, onError }: MagicSearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const { query, state, badge, handleQueryChange, handleSubmit, handleClear } =
    useMagicSearch({ onSuccess, onError });

  const isFetching = state.status === "fetching";
  const isDone = state.status === "done";
  const hasQuery = query.length > 0;

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") handleSubmit();
    if (e.key === "Escape") handleClear();
  }

  return (
    <div className="space-y-2">
      {/* ── Input Row ── */}
      <div
        className="flex items-center gap-2 px-3 h-10 rounded-xl transition-all duration-150"
        style={{
          background: "rgba(255,255,255,0.04)",
          border: `1px solid ${
            state.status === "error"
              ? "rgba(239,68,68,0.35)"
              : state.status === "detecting" || state.status === "fetching"
              ? "rgba(74,222,128,0.25)"
              : "rgba(255,255,255,0.08)"
          }`,
          boxShadow:
            state.status === "detecting" || state.status === "fetching"
              ? "0 0 12px rgba(74,222,128,0.06)"
              : "none",
        }}
      >
        {/* Leading icon */}
        <div className="flex-shrink-0 w-4 flex items-center justify-center">
          {isFetching ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            >
              <TbLoader2 size={14} style={{ color: "#4ade80" }} />
            </motion.div>
          ) : (
            <TbSearch
              size={14}
              style={{
                color:
                  state.status === "detecting"
                    ? "#4ade80"
                    : "rgba(255,255,255,0.25)",
                transition: "color 0.15s ease",
              }}
            />
          )}
        </div>

        {/* Input */}
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => handleQueryChange(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Paste a URL, DOI, ISBN, or YouTube link..."
          className="flex-1 bg-transparent text-[12px] outline-none placeholder:text-[rgba(255,255,255,0.18)]"
          style={{
            color: "rgba(255,255,255,0.75)",
            fontFamily: "'DM Sans', sans-serif",
          }}
          disabled={isFetching}
          autoComplete="off"
          spellCheck={false}
        />

        {/* Clear button */}
        <AnimatePresence>
          {hasQuery && !isFetching && (
            <motion.button
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.7 }}
              transition={{ duration: 0.12 }}
              onClick={handleClear}
              className="flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center"
              style={{
                background: "rgba(255,255,255,0.08)",
                color: "rgba(255,255,255,0.35)",
              }}
              whileHover={{ background: "rgba(255,255,255,0.14)" }}
              whileTap={{ scale: 0.9 }}
            >
              <TbX size={11} />
            </motion.button>
          )}
        </AnimatePresence>

        {/* Generate button */}
        <motion.button
          onClick={handleSubmit}
          disabled={isFetching || !hasQuery}
          className="flex items-center gap-1.5 px-3 h-7 rounded-lg text-[11px] font-semibold flex-shrink-0"
          style={{
            background:
              hasQuery && !isFetching
                ? "rgba(74,222,128,0.15)"
                : "rgba(255,255,255,0.05)",
            color:
              hasQuery && !isFetching ? "#4ade80" : "rgba(255,255,255,0.25)",
            border: `1px solid ${
              hasQuery && !isFetching
                ? "rgba(74,222,128,0.25)"
                : "rgba(255,255,255,0.07)"
            }`,
            fontFamily: "'DM Sans', sans-serif",
            letterSpacing: "-0.01em",
            cursor: hasQuery && !isFetching ? "pointer" : "not-allowed",
            transition: "all 0.15s ease",
          }}
          whileTap={hasQuery && !isFetching ? { scale: 0.97 } : {}}
        >
          <TbSparkles size={11} />
          {isFetching ? "Fetching..." : "Generate"}
        </motion.button>
      </div>

      {/* ── Detection badge + status ── */}
      <AnimatePresence>
        {(badge || state.status === "error") && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg"
            style={{
              background:
                state.status === "error"
                  ? "rgba(239,68,68,0.08)"
                  : isDone
                  ? "rgba(74,222,128,0.08)"
                  : "rgba(255,255,255,0.03)",
              border: `1px solid ${
                state.status === "error"
                  ? "rgba(239,68,68,0.18)"
                  : isDone
                  ? "rgba(74,222,128,0.18)"
                  : "rgba(255,255,255,0.06)"
              }`,
            }}
          >
            {state.status === "error" ? (
              <>
                <span className="text-[11px]">⚠️</span>
                <span
                  className="text-[11px]"
                  style={{
                    color: "rgba(252,165,165,0.9)",
                    fontFamily: "ui-monospace, monospace",
                  }}
                >
                  {state.error}
                </span>
              </>
            ) : (
              <>
                <span className="text-[11px]">{badge?.icon}</span>
                <span
                  className="text-[11px] font-medium"
                  style={{
                    color: isDone ? "#4ade80" : "rgba(255,255,255,0.4)",
                    fontFamily: "ui-monospace, monospace",
                    letterSpacing: "0.04em",
                  }}
                >
                  {isDone ? "✓ Metadata fetched — form pre-filled" : badge?.label}
                </span>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}