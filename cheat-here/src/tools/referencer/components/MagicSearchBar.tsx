import { useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TbSearch, TbSparkles, TbX, TbLoader2, TbBook, TbChevronRight } from "react-icons/tb";
import { useMagicSearch } from "../hooks/useMagicSearch";
import type { CitationFormData, SourceType } from "../Types";
import type { BookSearchResult } from "../lib/magicSearch.types";

interface MagicSearchBarProps {
  onSuccess: (formData: CitationFormData, detectedType: SourceType) => void;
  onError: (message: string) => void;
}

export default function MagicSearchBar({ onSuccess, onError }: MagicSearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const { query, state, badge, handleQueryChange, handleConfirmSearch, handleSubmit, handlePickResult, handleClear } =
    useMagicSearch({ onSuccess, onError });

  const isFetching  = state.status === "fetching";
  const isSearching = state.status === "searching";
  const isSpinning  = isFetching || isSearching;
  const isDone      = state.status === "done";
  const hasQuery    = query.length > 0;
  const showResults = state.status === "results" && state.searchResults.length > 0;
  const isExactKind = state.detectedKind && state.detectedKind !== "book_search";
  const isBookSearch = state.detectedKind === "book_search";

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") {
      if (isExactKind) {
        handleSubmit();
      } else if (isBookSearch) {
        handleConfirmSearch();
      }
    }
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
              : state.status !== "idle"
              ? "rgba(74,222,128,0.25)"
              : "rgba(255,255,255,0.08)"
          }`,
          boxShadow:
            state.status !== "idle" && state.status !== "error"
              ? "0 0 12px rgba(74,222,128,0.06)"
              : "none",
        }}
      >
        {/* Leading icon */}
        <div className="flex-shrink-0 w-4 flex items-center justify-center">
          {isSpinning ? (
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
                color: state.status !== "idle" ? "#4ade80" : "rgba(255,255,255,0.25)",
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
          placeholder="Title, URL, DOI, ISBN, or YouTube link..."
          className="flex-1 bg-transparent text-[12px] outline-none placeholder:text-[rgba(255,255,255,0.18)]"
          style={{ color: "rgba(255,255,255,0.75)", fontFamily: "'DM Sans', sans-serif" }}
          autoComplete="off"
          spellCheck={false}
        />

        {/* Clear */}
        <AnimatePresence>
          {hasQuery && !isSpinning && (
            <motion.button
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.7 }}
              transition={{ duration: 0.12 }}
              onClick={handleClear}
              className="flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center"
              style={{ background: "rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.35)" }}
              whileHover={{ background: "rgba(255,255,255,0.14)" }}
              whileTap={{ scale: 0.9 }}
            >
              <TbX size={11} />
            </motion.button>
          )}
        </AnimatePresence>

        {/* Confirm action — shown for exact-match kinds and book search */}
        <AnimatePresence>
          {(isExactKind || isBookSearch) && (
            <motion.button
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: "auto" }}
              exit={{ opacity: 0, width: 0 }}
              onClick={isExactKind ? handleSubmit : handleConfirmSearch}
              disabled={isSpinning}
              className="flex items-center gap-1.5 px-3 h-7 rounded-lg text-[11px] font-semibold flex-shrink-0 overflow-hidden"
              style={{
                background: "rgba(74,222,128,0.15)",
                color: "#4ade80",
                border: "1px solid rgba(74,222,128,0.25)",
                fontFamily: "'DM Sans', sans-serif",
                letterSpacing: "-0.01em",
                cursor: isSpinning ? "not-allowed" : "pointer",
              }}
              whileTap={!isSpinning ? { scale: 0.97 } : {}}
              transition={{ duration: 0.15 }}
            >
              <TbSparkles size={11} />
              {isFetching ? "Fetching..." : isBookSearch ? "Search" : "Generate"}
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* ── Book search results dropdown ── */}
      <AnimatePresence>
        {showResults && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-xl overflow-hidden"
            style={{
              background: "rgba(14,14,18,0.97)",
              border: "1px solid rgba(255,255,255,0.08)",
              boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
            }}
          >
            {/* Header */}
            <div
              className="flex items-center justify-between px-3 py-2"
              style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
            >
              <span
                className="text-[10px] font-semibold uppercase"
                style={{
                  color: "rgba(255,255,255,0.2)",
                  fontFamily: "ui-monospace, monospace",
                  letterSpacing: "0.1em",
                }}
              >
                Top {state.searchResults.length} results from Open Library
              </span>
              <span
                className="text-[10px]"
                style={{ color: "rgba(255,255,255,0.15)", fontFamily: "ui-monospace, monospace" }}
              >
                ↵ to select
              </span>
            </div>

            {/* Results */}
            <div className="p-1.5 space-y-0.5">
              {state.searchResults.map((result: BookSearchResult, i: number) => (
                <BookResultRow
                  key={result.key || i}
                  result={result}
                  onPick={handlePickResult}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Status badge ── */}
      <AnimatePresence>
        {(badge && !showResults && state.status !== "results") || state.status === "error" || isDone ? (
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
                <span className="text-[11px]" style={{ color: "rgba(252,165,165,0.9)", fontFamily: "ui-monospace, monospace" }}>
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
        ) : null}
      </AnimatePresence>
    </div>
  );
}

// ─── Single Result Row ────────────────────────────────────────────────────────

function BookResultRow({
  result,
  onPick,
}: {
  result: BookSearchResult;
  onPick: (r: BookSearchResult) => void;
}) {
  return (
    <motion.button
      onClick={() => onPick(result)}
      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left"
      style={{ background: "transparent" }}
      whileHover={{ background: "rgba(255,255,255,0.05)" }}
      whileTap={{ scale: 0.99 }}
      transition={{ duration: 0.1 }}
    >
      {/* Book icon */}
      <div
        className="w-7 h-7 rounded-md flex items-center justify-center flex-shrink-0"
        style={{ background: "rgba(74,222,128,0.08)", border: "1px solid rgba(74,222,128,0.15)" }}
      >
        <TbBook size={13} style={{ color: "#4ade80" }} />
      </div>

      {/* Text */}
      <div className="flex-1 min-w-0">
        <p
          className="text-[12px] font-medium truncate"
          style={{ color: "rgba(255,255,255,0.85)", fontFamily: "'DM Sans', sans-serif" }}
        >
          {result.title}
        </p>
        <p
          className="text-[11px] truncate mt-0.5"
          style={{ color: "rgba(255,255,255,0.3)", fontFamily: "ui-monospace, monospace" }}
        >
          {[result.authors || "Unknown author", result.year || "n.d.", result.publisher].filter(Boolean).join(" · ")}
        </p>
      </div>

      {/* Arrow */}
      <TbChevronRight size={13} style={{ color: "rgba(255,255,255,0.2)", flexShrink: 0 }} />
    </motion.button>
  );
}