import { motion, AnimatePresence } from "framer-motion";
import type { CitationFormData, SourceType, StyleKey } from "../Types";
import { SOURCE_TYPE_CONFIGS, SOURCE_TYPES } from "../config/Sourcetypes";
import { AVAILABLE_STYLES } from "../engine/CitationEngine";

// ─── Shared input styles ──────────────────────────────────────────────────────

const inputStyle: React.CSSProperties = {
  background: "rgba(255,255,255,0.04)",
  border: "1px solid rgba(255,255,255,0.08)",
  color: "white",
  fontFamily: "inherit",
  outline: "none",
  transition: "border-color 0.15s ease",
};

const labelStyle: React.CSSProperties = {
  color: "rgba(255,255,255,0.4)",
  fontFamily: "ui-monospace, monospace",
  letterSpacing: "0.06em",
};

// ─── Sub-components ───────────────────────────────────────────────────────────

function StyledSelect({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-3 h-9 rounded-lg text-[12px] appearance-none cursor-pointer"
      style={inputStyle}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value} style={{ background: "#0e0e14" }}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

function StyledInput({
  value,
  onChange,
  placeholder,
  className = "",
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  className?: string;
}) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={`w-full px-3 h-9 rounded-lg text-[12px] placeholder:text-[rgba(255,255,255,0.18)] focus:border-[rgba(255,255,255,0.2)] ${className}`}
      style={inputStyle}
    />
  );
}

// ─── Main Form ────────────────────────────────────────────────────────────────

interface DynamicFormProps {
  selectedStyle: StyleKey;
  selectedType: SourceType;
  formData: CitationFormData;
  onStyleChange: (s: StyleKey) => void;
  onTypeChange: (t: SourceType) => void;
  onFieldChange: (key: string, value: string | boolean) => void;
  onGenerate: () => void;
  error: string | null;
}

export default function DynamicForm({
  selectedStyle,
  selectedType,
  formData,
  onStyleChange,
  onTypeChange,
  onFieldChange,
  onGenerate,
  error,
}: DynamicFormProps) {
  const config = SOURCE_TYPE_CONFIGS[selectedType];
  const formRecord = formData as Record<string, unknown>;

  return (
    <div className="space-y-4">
      {/* ── Row 1: Style + Type selectors — stack on xs, side-by-side on sm+ ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label className="block text-[10px] font-semibold uppercase" style={labelStyle}>
            Reference Style
          </label>
          <StyledSelect
            value={selectedStyle}
            onChange={(v) => onStyleChange(v as StyleKey)}
            options={AVAILABLE_STYLES.map((s) => ({ value: s.key, label: s.name }))}
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-[10px] font-semibold uppercase" style={labelStyle}>
            Source Type
          </label>
          <StyledSelect
            value={selectedType}
            onChange={(v) => onTypeChange(v as SourceType)}
            options={SOURCE_TYPES.map((t) => ({
              value: t,
              label: SOURCE_TYPE_CONFIGS[t].icon + "  " + SOURCE_TYPE_CONFIGS[t].label,
            }))}
          />
        </div>
      </div>

      {/* ── Dynamic Fields ── */}
      <AnimatePresence mode="wait">
        <motion.div
          key={selectedType}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-3"
        >
          {config.fields.map((field) => {
            // Checkbox field
            if (field.type === "checkbox") {
              return (
                <label
                  key={field.key}
                  className="flex items-center gap-2.5 cursor-pointer group"
                >
                  <div className="relative w-4 h-4 flex-shrink-0">
                    <input
                      type="checkbox"
                      checked={Boolean(formRecord[field.key])}
                      onChange={(e) => onFieldChange(field.key, e.target.checked)}
                      className="peer appearance-none w-4 h-4 rounded"
                      style={{
                        background: "rgba(255,255,255,0.04)",
                        border: "1px solid rgba(255,255,255,0.12)",
                        cursor: "pointer",
                      }}
                    />
                    {Boolean(formRecord[field.key]) && (
                      <div
                        className="absolute inset-0 rounded flex items-center justify-center pointer-events-none"
                        style={{ background: "#4ade80" }}
                      >
                        <svg width="9" height="7" viewBox="0 0 9 7" fill="none">
                          <path d="M1 3.5L3.5 6L8 1" stroke="#030a05" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </div>
                    )}
                  </div>
                  <span
                    className="text-[12px]"
                    style={{ color: "rgba(255,255,255,0.5)", fontFamily: "'DM Sans', sans-serif" }}
                  >
                    {field.label}
                  </span>
                </label>
              );
            }

            // Date-parts field — always 3 cols but compact on mobile
            if (field.type === "date-parts") {
              return (
                <div key={field.key} className="space-y-1.5">
                  <label className="block text-[10px] font-semibold uppercase" style={labelStyle}>
                    {field.label}
                  </label>
                  <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                    <StyledInput
                      value={String(formRecord["dayAccessed"] ?? "")}
                      onChange={(v) => onFieldChange("dayAccessed", v)}
                      placeholder="Day"
                    />
                    <StyledInput
                      value={String(formRecord["monthAccessed"] ?? "")}
                      onChange={(v) => onFieldChange("monthAccessed", v)}
                      placeholder="Month"
                    />
                    <StyledInput
                      value={String(formRecord["yearAccessed"] ?? "")}
                      onChange={(v) => onFieldChange("yearAccessed", v)}
                      placeholder="Year"
                    />
                  </div>
                </div>
              );
            }

            // Standard text field
            return (
              <div key={field.key} className="space-y-1.5">
                <label className="block text-[10px] font-semibold uppercase" style={labelStyle}>
                  {field.label}
                  {field.required && (
                    <span className="ml-1" style={{ color: "#4ade80" }}>*</span>
                  )}
                </label>
                <StyledInput
                  value={String(formRecord[field.key] ?? "")}
                  onChange={(v) => onFieldChange(field.key, v)}
                  placeholder={field.placeholder}
                />
              </div>
            );
          })}
        </motion.div>
      </AnimatePresence>

      {/* ── Error ── */}
      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="text-[11px] px-3 py-2 rounded-lg"
            style={{
              background: "rgba(239,68,68,0.1)",
              border: "1px solid rgba(239,68,68,0.2)",
              color: "rgba(252,165,165,0.9)",
              fontFamily: "ui-monospace, monospace",
            }}
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>

      {/* ── Generate button ── */}
      <motion.button
        onClick={onGenerate}
        className="w-full h-9 rounded-lg text-[12px] font-semibold flex items-center justify-center gap-2"
        style={{
          background: "#4ade80",
          color: "#030a05",
          fontFamily: "'DM Sans', sans-serif",
          letterSpacing: "-0.01em",
        }}
        whileHover={{ boxShadow: "0 0 20px rgba(74,222,128,0.25)" }}
        whileTap={{ scale: 0.98 }}
        transition={{ duration: 0.15 }}
      >
        Generate Reference
      </motion.button>
    </div>
  );
}