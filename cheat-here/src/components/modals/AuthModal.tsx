import { useState, useCallback, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TbX, TbLoader2, TbMail, TbLock, TbCheck } from "react-icons/tb";
import { useAuth } from "../../context/AuthContext";
import { posthog } from "../../lib/posthog";

// ─── Types ────────────────────────────────────────────────────────────────────

interface AuthModalProps {
  isOpen:      boolean;
  onClose:     () => void;
  defaultTab?: "signin" | "signup";
}

type Tab        = "signin" | "signup";
type CloseMethod = "x_button" | "backdrop" | "escape_key" | "success";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function friendlyError(message: string): string {
  if (message.includes("Invalid login credentials"))  return "Wrong email or password.";
  if (message.includes("Email not confirmed"))         return "Check your inbox and confirm your email first.";
  if (message.includes("User already registered"))     return "An account with this email already exists. Sign in instead.";
  if (message.includes("Password should be at least")) return "Password must be at least 6 characters.";
  return message;
}

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  );
}

function Divider() {
  return (
    <div className="flex items-center gap-3 my-4">
      <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.07)" }} />
      <span className="text-[10px] font-medium" style={{ color: "rgba(255,255,255,0.2)", fontFamily: "ui-monospace, monospace", letterSpacing: "0.06em" }}>OR</span>
      <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.07)" }} />
    </div>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function AuthModal({ isOpen, onClose, defaultTab = "signin" }: AuthModalProps) {
  const { signIn, signUp, signInWithGoogle } = useAuth();

  const [tab,           setTab]           = useState<Tab>(defaultTab);
  const [email,         setEmail]         = useState("");
  const [password,      setPassword]      = useState("");
  const [loading,       setLoading]       = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error,         setError]         = useState<string | null>(null);
  const [done,          setDone]          = useState(false);

  // ── DROP-OFF TRACKING ─────────────────────────────────────────────────────
  //
  // We track Auth_Modal_Closed ONLY when the user actively rejects the modal
  // (X button, backdrop click, Escape key). We must NOT fire it when the modal
  // closes after a successful auth, since that's a conversion, not a drop-off.
  //
  // Pattern: a ref records the close method. On unmount / isOpen→false, if the
  // ref holds a "rejection" method we fire the event. If the modal closed
  // because of success, closeMethodRef.current is set to "success" first,
  // which suppresses the drop-off event.
  //
  // useRef (not useState) so updates are synchronous and don't cause re-renders
  // between the "set close method" and "call onClose" calls.
  const closeMethodRef  = useRef<CloseMethod | null>(null);
  const openedTabRef    = useRef<Tab>(defaultTab); // track which tab was open at close time

  // Sync the opened-tab ref whenever the modal opens
  useEffect(() => {
    if (isOpen) {
      openedTabRef.current  = tab;
      closeMethodRef.current = null; // reset on each open
    }
  }, [isOpen, tab]);

  // Fire drop-off event when isOpen transitions false
  useEffect(() => {
    if (isOpen) return; // only react to close transitions
    if (!closeMethodRef.current) return; // modal was never properly opened
    if (closeMethodRef.current === "success") return; // conversion — not a drop-off

    posthog.capture("Auth_Modal_Closed", {
      method:   closeMethodRef.current,
      tab:      openedTabRef.current,
      had_input: email.length > 0 || password.length > 0,
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]); // only run on open/close transitions

  // ── Internal close handler ────────────────────────────────────────────────

  const reset = useCallback(() => {
    setEmail(""); setPassword(""); setError(null);
    setDone(false); setLoading(false); setGoogleLoading(false);
  }, []);

  const close = useCallback((method: CloseMethod) => {
    closeMethodRef.current = method;
    reset();
    onClose();
  }, [reset, onClose]);

  const switchTab = (t: Tab) => { reset(); setTab(t); };

  // ── Google OAuth ─────────────────────────────────────────────────────────

  const handleGoogle = async () => {
    setGoogleLoading(true);
    setError(null);
    posthog.capture("Auth_Google_Clicked", { tab });
    const { error } = await signInWithGoogle();
    // signInWithOAuth redirects the browser. We only reach here on error.
    setGoogleLoading(false);
    if (error) {
      posthog.capture("Auth_Sign_In_Failed", { method: "google", reason: error.message });
      setError(error.message);
    }
  };

  // ── Email / password ─────────────────────────────────────────────────────

  const handleSubmit = async () => {
    if (!email.trim() || !password.trim()) { setError("Please fill in both fields."); return; }
    setLoading(true);
    setError(null);

    if (tab === "signin") {
      posthog.capture("Auth_Sign_In_Attempted", {});
      const { error } = await signIn(email, password);
      setLoading(false);
      if (error) {
        posthog.capture("Auth_Sign_In_Failed", { method: "email", reason: error.message });
        setError(friendlyError(error.message));
        return;
      }
      // Auth_Sign_In_Success is captured in AuthContext (onAuthStateChange)
      // so it fires for both email AND Google OAuth without duplication.
      close("success");
    } else {
      posthog.capture("Auth_Sign_Up_Attempted", {});
      const { error } = await signUp(email, password);
      setLoading(false);
      if (error) {
        posthog.capture("Auth_Sign_Up_Failed", { reason: error.message });
        setError(friendlyError(error.message));
        return;
      }
      posthog.capture("Auth_Sign_Up_Success", {});
      setDone(true);
      // Don't close — show the "check your inbox" confirmation state instead
    }
  };

  // ── Keyboard handler ──────────────────────────────────────────────────────
  // Attached to the modal panel's onKeyDown so it only fires when focus is
  // inside the modal, not globally.

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter"  && !loading && !googleLoading) void handleSubmit();
    if (e.key === "Escape") close("escape_key");
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop — click = drop-off */}
          <motion.div
            key="auth-bg"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => close("backdrop")}
            className="fixed inset-0 z-[60]"
            style={{ background: "rgba(0,0,0,0.72)", backdropFilter: "blur(8px)" }}
          />

          {/* Panel */}
          <motion.div
            key="auth-panel"
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1,    y: 0  }}
            exit={{    opacity: 0, scale: 0.96, y: 16 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-[61] flex items-center justify-center p-4 pointer-events-none"
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Authentication Modal"
              className="w-full max-w-sm rounded-2xl overflow-hidden pointer-events-auto"
              style={{ background: "rgba(11,11,15,0.99)", border: "1px solid rgba(255,255,255,0.09)", boxShadow: "0 0 0 1px rgba(0,0,0,0.5), 0 32px 64px rgba(0,0,0,0.85)" }}
              onKeyDown={onKeyDown}
            >
              {/* Mac titlebar */}
              <div className="flex items-center px-4 h-9 gap-2" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)", background: "rgba(255,255,255,0.02)" }}>
                <div className="flex items-center gap-1.5">
                  {/* X button — explicit rejection */}
                  <button
                    onClick={() => close("x_button")}
                    className="w-3 h-3 rounded-full flex items-center justify-center group"
                    style={{ background: "#ff5f57" }}
                    aria-label="Close"
                  >
                    <TbX size={7} className="opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: "#7a1f1a" }} />
                  </button>
                  <div className="w-3 h-3 rounded-full" style={{ background: "#febc2e", opacity: 0.5 }} />
                  <div className="w-3 h-3 rounded-full" style={{ background: "#28c840", opacity: 0.5 }} />
                </div>
                <span className="mx-auto text-[11px] font-medium" style={{ color: "rgba(255,255,255,0.2)", fontFamily: "ui-monospace, monospace", letterSpacing: "0.02em" }}>
                  auth.cheathere
                </span>
              </div>

              <div className="p-6">
                {done ? (
                  // ── Signup confirmation ────────────────────────────────────
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center text-center gap-4 py-4">
                    <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background: "rgba(74,222,128,0.12)", border: "1px solid rgba(74,222,128,0.25)" }}>
                      <TbCheck size={22} style={{ color: "#4ade80" }} />
                    </div>
                    <div>
                      <p className="font-semibold text-white text-[14px] mb-1" style={{ fontFamily: "'DM Sans', sans-serif" }}>Check your inbox</p>
                      <p className="text-[12px]" style={{ color: "rgba(255,255,255,0.4)", fontFamily: "'DM Sans', sans-serif" }}>
                        We sent a confirmation link to{" "}
                        <span style={{ color: "rgba(255,255,255,0.7)" }}>{email}</span>.
                        Click it to activate your account.
                      </p>
                    </div>
                    {/* "Got it" after signup confirmation is a success close — not a drop-off */}
                    <button
                      onClick={() => close("success")}
                      className="mt-2 w-full h-9 rounded-xl text-[12px] font-semibold"
                      style={{ background: "rgba(74,222,128,0.15)", color: "#4ade80", border: "1px solid rgba(74,222,128,0.25)", fontFamily: "'DM Sans', sans-serif" }}
                    >
                      Got it
                    </button>
                  </motion.div>
                ) : (
                  <>
                    {/* Tab switcher */}
                    <div className="flex p-0.5 rounded-lg mb-5" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
                      {(["signin", "signup"] as Tab[]).map((t) => (
                        <button
                          key={t} onClick={() => switchTab(t)}
                          className="flex-1 h-7 rounded-md text-[12px] font-medium transition-all"
                          style={{ background: tab === t ? "rgba(255,255,255,0.09)" : "transparent", color: tab === t ? "white" : "rgba(255,255,255,0.4)", border: tab === t ? "1px solid rgba(255,255,255,0.1)" : "1px solid transparent", fontFamily: "'DM Sans', sans-serif" }}
                        >
                          {t === "signin" ? "Sign in" : "Sign up"}
                        </button>
                      ))}
                    </div>

                    {/* Google button */}
                    <motion.button
                      onClick={() => void handleGoogle()}
                      disabled={googleLoading || loading}
                      className="w-full h-10 rounded-xl text-[13px] font-semibold flex items-center justify-center gap-2.5"
                      style={{ background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.85)", border: "1px solid rgba(255,255,255,0.12)", fontFamily: "'DM Sans', sans-serif", letterSpacing: "-0.01em", cursor: googleLoading || loading ? "not-allowed" : "pointer", transition: "all 0.15s ease" }}
                      whileHover={!googleLoading && !loading ? { background: "rgba(255,255,255,0.1)", borderColor: "rgba(255,255,255,0.18)" } : {}}
                      whileTap={!googleLoading && !loading ? { scale: 0.98 } : {}}
                    >
                      {googleLoading
                        ? <motion.span animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}><TbLoader2 size={16} /></motion.span>
                        : <><GoogleIcon /> Continue with Google</>
                      }
                    </motion.button>

                    <Divider />

                    {/* Email + password */}
                    <div className="space-y-2.5">
                      <AuthField icon={<TbMail size={13} />} type="email"    placeholder="Email address" value={email}    onChange={setEmail}    disabled={loading || googleLoading} />
                      <AuthField icon={<TbLock size={13} />} type="password" placeholder="Password"      value={password} onChange={setPassword} disabled={loading || googleLoading} />
                    </div>

                    {/* Error */}
                    <AnimatePresence>
                      {error && (
                        <motion.p
                          initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
                          className="mt-3 text-[11px] px-3 py-2 rounded-lg"
                          style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.18)", color: "rgba(252,165,165,0.9)", fontFamily: "ui-monospace, monospace" }}
                        >
                          {error}
                        </motion.p>
                      )}
                    </AnimatePresence>

                    {/* Submit */}
                    <motion.button
                      onClick={() => void handleSubmit()}
                      disabled={loading || googleLoading}
                      className="mt-4 w-full h-10 rounded-xl text-[13px] font-semibold flex items-center justify-center gap-2"
                      style={{ background: loading || googleLoading ? "rgba(74,222,128,0.08)" : "#4ade80", color: loading || googleLoading ? "rgba(74,222,128,0.4)" : "#030a05", fontFamily: "'DM Sans', sans-serif", letterSpacing: "-0.01em", cursor: loading || googleLoading ? "not-allowed" : "pointer", transition: "all 0.15s ease" }}
                      whileTap={!loading && !googleLoading ? { scale: 0.98 } : {}}
                    >
                      {loading
                        ? <motion.span animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}><TbLoader2 size={16} /></motion.span>
                        : tab === "signin" ? "Sign in with email" : "Create account"
                      }
                    </motion.button>

                    {/* Switch hint */}
                    <p className="mt-4 text-center text-[11px]" style={{ color: "rgba(255,255,255,0.2)", fontFamily: "ui-monospace, monospace" }}>
                      {tab === "signin" ? "No account? " : "Already have one? "}
                      <button onClick={() => switchTab(tab === "signin" ? "signup" : "signin")} className="underline" style={{ color: "rgba(255,255,255,0.45)" }}>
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

// ─── Input field ──────────────────────────────────────────────────────────────

function AuthField({ icon, type, placeholder, value, onChange, disabled }: {
  icon: React.ReactNode; type: string; placeholder: string;
  value: string; onChange: (v: string) => void; disabled: boolean;
}) {
  return (
    <div className="flex items-center gap-2.5 px-3 h-10 rounded-xl" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}>
      <span style={{ color: "rgba(255,255,255,0.25)", flexShrink: 0 }}>{icon}</span>
      <input
        type={type} placeholder={placeholder} value={value}
        onChange={(e) => onChange(e.target.value)} disabled={disabled}
        autoComplete={type === "email" ? "email" : type === "password" ? "current-password" : "off"}
        className="flex-1 bg-transparent text-[13px] outline-none placeholder:text-[rgba(255,255,255,0.18)]"
        style={{ color: "rgba(255,255,255,0.85)", fontFamily: "'DM Sans', sans-serif" }}
      />
    </div>
  );
}