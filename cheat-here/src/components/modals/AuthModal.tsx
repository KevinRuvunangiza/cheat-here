import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TbX, TbLoader2, TbMail, TbLock, TbCheck } from "react-icons/tb";
import { useAuth } from "../../context/AuthContext";

// ─── Types ────────────────────────────────────────────────────────────────────

interface AuthModalProps {
  isOpen:   boolean;
  onClose:  () => void;
  defaultTab?: "signin" | "signup";
}

type Tab = "signin" | "signup";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function friendlyError(message: string): string {
  if (message.includes("Invalid login credentials"))
    return "Wrong email or password.";
  if (message.includes("Email not confirmed"))
    return "Check your inbox and confirm your email first.";
  if (message.includes("User already registered"))
    return "An account with this email already exists. Sign in instead.";
  if (message.includes("Password should be at least"))
    return "Password must be at least 6 characters.";
  return message;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function AuthModal({ isOpen, onClose, defaultTab = "signin" }: AuthModalProps) {
  const { signIn, signUp } = useAuth();

  const [tab,      setTab]      = useState<Tab>(defaultTab);
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState<string | null>(null);
  const [done,     setDone]     = useState(false); // signup confirmation state

  const reset = useCallback(() => {
    setEmail("");
    setPassword("");
    setError(null);
    setDone(false);
    setLoading(false);
  }, []);

  const switchTab = (t: Tab) => {
    reset();
    setTab(t);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSubmit = async () => {
    if (!email.trim() || !password.trim()) {
      setError("Please fill in both fields.");
      return;
    }

    setLoading(true);
    setError(null);

    if (tab === "signin") {
      const { error } = await signIn(email, password);
      setLoading(false);
      if (error) { setError(friendlyError(error.message)); return; }
      handleClose(); // success — session is set, modal closes
    } else {
      const { error } = await signUp(email, password);
      setLoading(false);
      if (error) { setError(friendlyError(error.message)); return; }
      setDone(true); // show "check your email" state
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !loading) handleSubmit();
    if (e.key === "Escape") handleClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={handleClose}
            className="fixed inset-0 z-[60]"
            style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(6px)" }}
          />

          {/* Modal */}
          <motion.div
            key="modal"
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1,    y: 0  }}
            exit={{    opacity: 0, scale: 0.96, y: 16 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-[61] flex items-center justify-center p-4 pointer-events-none"
          >
            <div
              className="w-full max-w-sm rounded-2xl overflow-hidden pointer-events-auto"
              style={{
                background: "rgba(14, 14, 18, 0.98)",
                border: "1px solid rgba(255,255,255,0.09)",
                boxShadow: "0 0 0 1px rgba(0,0,0,0.5), 0 32px 64px rgba(0,0,0,0.8)",
              }}
              onKeyDown={onKeyDown}
            >
              {/* ── Mac titlebar ── */}
              <div
                className="flex items-center px-4 h-9 gap-2"
                style={{ borderBottom: "1px solid rgba(255,255,255,0.06)", background: "rgba(255,255,255,0.02)" }}
              >
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={handleClose}
                    className="w-3 h-3 rounded-full flex items-center justify-center group"
                    style={{ background: "#ff5f57" }}
                  >
                    <TbX size={7} className="opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: "#7a1f1a" }} />
                  </button>
                  <div className="w-3 h-3 rounded-full" style={{ background: "#febc2e", opacity: 0.5 }} />
                  <div className="w-3 h-3 rounded-full" style={{ background: "#28c840", opacity: 0.5 }} />
                </div>
                <span
                  className="ml-auto mr-auto text-[11px] font-medium"
                  style={{ color: "rgba(255,255,255,0.25)", fontFamily: "ui-monospace, monospace", letterSpacing: "0.02em" }}
                >
                  auth.cheathere
                </span>
              </div>

              <div className="p-6">
                {done ? (
                  // ── Sign-up confirmation ──
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col items-center text-center gap-4 py-4"
                  >
                    <div
                      className="w-12 h-12 rounded-full flex items-center justify-center"
                      style={{ background: "rgba(74,222,128,0.12)", border: "1px solid rgba(74,222,128,0.25)" }}
                    >
                      <TbCheck size={22} style={{ color: "#4ade80" }} />
                    </div>
                    <div>
                      <p className="font-semibold text-white text-[14px] mb-1" style={{ fontFamily: "'DM Sans', sans-serif" }}>
                        Check your inbox
                      </p>
                      <p className="text-[12px]" style={{ color: "rgba(255,255,255,0.4)", fontFamily: "'DM Sans', sans-serif" }}>
                        We sent a confirmation link to <span style={{ color: "rgba(255,255,255,0.7)" }}>{email}</span>.
                        Click it to activate your account.
                      </p>
                    </div>
                    <button
                      onClick={handleClose}
                      className="mt-2 w-full h-9 rounded-xl text-[12px] font-semibold"
                      style={{
                        background: "rgba(74,222,128,0.15)",
                        color: "#4ade80",
                        border: "1px solid rgba(74,222,128,0.25)",
                        fontFamily: "'DM Sans', sans-serif",
                      }}
                    >
                      Got it
                    </button>
                  </motion.div>
                ) : (
                  <>
                    {/* ── Tab switcher ── */}
                    <div
                      className="flex p-0.5 rounded-lg mb-6"
                      style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}
                    >
                      {(["signin", "signup"] as Tab[]).map((t) => (
                        <button
                          key={t}
                          onClick={() => switchTab(t)}
                          className="flex-1 h-7 rounded-md text-[12px] font-medium transition-all"
                          style={{
                            background: tab === t ? "rgba(255,255,255,0.09)" : "transparent",
                            color: tab === t ? "white" : "rgba(255,255,255,0.4)",
                            border: tab === t ? "1px solid rgba(255,255,255,0.1)" : "1px solid transparent",
                            fontFamily: "'DM Sans', sans-serif",
                            letterSpacing: "-0.01em",
                          }}
                        >
                          {t === "signin" ? "Sign in" : "Sign up"}
                        </button>
                      ))}
                    </div>

                    {/* ── Fields ── */}
                    <div className="space-y-3">
                      <AuthField
                        icon={<TbMail size={13} />}
                        type="email"
                        placeholder="Email address"
                        value={email}
                        onChange={setEmail}
                        disabled={loading}
                      />
                      <AuthField
                        icon={<TbLock size={13} />}
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={setPassword}
                        disabled={loading}
                      />
                    </div>

                    {/* ── Error ── */}
                    <AnimatePresence>
                      {error && (
                        <motion.p
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1,  y: 0  }}
                          exit={{    opacity: 0,  y: -4 }}
                          transition={{ duration: 0.15 }}
                          className="mt-3 text-[11px] px-3 py-2 rounded-lg"
                          style={{
                            background: "rgba(239,68,68,0.08)",
                            border: "1px solid rgba(239,68,68,0.18)",
                            color: "rgba(252,165,165,0.9)",
                            fontFamily: "ui-monospace, monospace",
                          }}
                        >
                          {error}
                        </motion.p>
                      )}
                    </AnimatePresence>

                    {/* ── Submit ── */}
                    <motion.button
                      onClick={handleSubmit}
                      disabled={loading}
                      className="mt-4 w-full h-10 rounded-xl text-[13px] font-semibold flex items-center justify-center gap-2"
                      style={{
                        background: loading ? "rgba(74,222,128,0.08)" : "#4ade80",
                        color: loading ? "rgba(74,222,128,0.4)" : "#030a05",
                        fontFamily: "'DM Sans', sans-serif",
                        letterSpacing: "-0.01em",
                        cursor: loading ? "not-allowed" : "pointer",
                        transition: "all 0.15s ease",
                      }}
                      whileTap={!loading ? { scale: 0.98 } : {}}
                    >
                      {loading ? (
                        <motion.span animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}>
                          <TbLoader2 size={16} />
                        </motion.span>
                      ) : (
                        tab === "signin" ? "Sign in" : "Create account"
                      )}
                    </motion.button>

                    {/* ── Switch hint ── */}
                    <p className="mt-4 text-center text-[11px]" style={{ color: "rgba(255,255,255,0.2)", fontFamily: "ui-monospace, monospace" }}>
                      {tab === "signin" ? "No account? " : "Already have one? "}
                      <button
                        onClick={() => switchTab(tab === "signin" ? "signup" : "signin")}
                        className="underline"
                        style={{ color: "rgba(255,255,255,0.45)" }}
                      >
                        {tab === "signin" ? "Sign up free" : "Sign in"}
                      </button>
                    </p>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ─── Reusable input field ─────────────────────────────────────────────────────

function AuthField({
  icon, type, placeholder, value, onChange, disabled,
}: {
  icon:        React.ReactNode;
  type:        string;
  placeholder: string;
  value:       string;
  onChange:    (v: string) => void;
  disabled:    boolean;
}) {
  return (
    <div
      className="flex items-center gap-2.5 px-3 h-10 rounded-xl"
      style={{
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.08)",
      }}
    >
      <span style={{ color: "rgba(255,255,255,0.25)", flexShrink: 0 }}>{icon}</span>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        autoComplete={type === "email" ? "email" : type === "password" ? "current-password" : "off"}
        className="flex-1 bg-transparent text-[13px] outline-none placeholder:text-[rgba(255,255,255,0.18)]"
        style={{ color: "rgba(255,255,255,0.85)", fontFamily: "'DM Sans', sans-serif" }}
      />
    </div>
  );
}