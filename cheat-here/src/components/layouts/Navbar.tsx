import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import { TbChevronDown, TbBolt, TbLogout, TbUser } from "react-icons/tb";
import { useAuth } from "../../context/AuthContext";
import AuthModal from "../modals/AuthModal";
import { dropdownVariants } from "../../animations/variants";
import { NAV_TOOLS } from "../../data/landingData";

export default function Navbar() {
  const { user, signOut } = useAuth();
  const [authOpen, setAuthOpen] = useState(false);
  const [authTab, setAuthTab] = useState<"signin" | "signup">("signin");
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Close user menu on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node))
        setUserMenuOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const initials = user?.email?.slice(0, 2).toUpperCase() ?? "??";
  const openSignIn = () => { setAuthTab("signin"); setAuthOpen(true); };
  const openSignUp = () => { setAuthTab("signup"); setAuthOpen(true); };
  const [toolsOpen, setToolsOpen] = useState(false);
  const [hoveredTool, setHoveredTool] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  // Close dropdown on outside click
  useEffect(() => {
    const onMouseDown = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node))
        setToolsOpen(false);
    };
    const onEsc = (e: KeyboardEvent) => { if (e.key === "Escape") setToolsOpen(false); };
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onEsc);
    };
  }, []);

  // Close dropdown on route change
  useEffect(() => {
    setToolsOpen(false);
  }, [location.pathname]);

  return (
    <>
    <motion.nav
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 h-14"
      style={{
        background: "rgba(8, 8, 10, 0.82)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        fontFamily: "'DM Mono', ui-monospace, monospace",
      }}
    >
      {/* ── Logo ── */}
      <motion.div whileHover={{ opacity: 0.7 }} transition={{ duration: 0.15 }}>
        <Link
          to="/"
          className="font-bold text-[20px] text-white select-none"
          style={{ letterSpacing: "-0.03em", textDecoration: "none" }}
        >
          cheat<span style={{ color: "#4ade80" }}>here</span>
          <span style={{ color: "rgba(255,255,255,0.2)" }}>.</span>
        </Link>
      </motion.div>

      {/* Right side */}
      <div className="flex items-center gap-1">

        {/* ── About link ── */}
        <motion.div whileTap={{ scale: 0.97 }}>
          <Link
            to="/about"
            className="flex items-center px-3 h-8 rounded-md text-[12px] font-medium select-none"
            style={{
              color: isActive("/about") ? "white" : "rgba(255,255,255,0.5)",
              background: isActive("/about") ? "rgba(255,255,255,0.07)" : "transparent",
              border: `1px solid ${isActive("/about") ? "rgba(255,255,255,0.1)" : "transparent"}`,
              letterSpacing: "0.01em",
              textDecoration: "none",
              transition: "color 0.15s ease, background 0.15s ease, border-color 0.15s ease",
            }}
          >
            About
          </Link>
        </motion.div>

        {/* ── Tools dropdown ── */}
        <div ref={dropdownRef} className="relative">
          <motion.button
            onClick={() => setToolsOpen((p) => !p)}
            className="flex items-center gap-1.5 px-3 h-8 rounded-md text-[12px] font-medium select-none cursor-pointer"
            style={{
              color: toolsOpen ? "white" : "rgba(255,255,255,0.5)",
              background: toolsOpen ? "rgba(255,255,255,0.07)" : "transparent",
              border: `1px solid ${toolsOpen ? "rgba(255,255,255,0.1)" : "transparent"}`,
              letterSpacing: "0.01em",
            }}
            whileTap={{ scale: 0.97 }}
            aria-expanded={toolsOpen}
            aria-haspopup="true"
          >
            Tools
            <motion.span
              animate={{ rotate: toolsOpen ? 180 : 0 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="flex items-center"
            >
              <TbChevronDown size={12} strokeWidth={2.5} />
            </motion.span>
          </motion.button>

          <AnimatePresence>
            {toolsOpen && (
              <motion.div
                variants={dropdownVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="absolute right-0 mt-2 w-52 rounded-xl overflow-hidden"
                style={{
                  background: "rgba(14, 14, 18, 0.95)",
                  backdropFilter: "blur(20px)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  boxShadow: "0 0 0 1px rgba(0,0,0,0.5), 0 12px 40px rgba(0,0,0,0.7)",
                }}
                role="menu"
              >
                <div className="p-1.5">
                  {NAV_TOOLS.map((tool) => {
                    const Icon = tool.icon;
                    const isHov = hoveredTool === tool.id;

                    const itemContent = (
                      <>
                        <div
                          className="w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0"
                          style={{
                            background: isHov ? "rgba(74,222,128,0.15)" : "rgba(255,255,255,0.05)",
                            border: `1px solid ${isHov ? "rgba(74,222,128,0.25)" : "rgba(255,255,255,0.07)"}`,
                            transition: "all 0.15s ease",
                          }}
                        >
                          <Icon
                            size={12}
                            style={{
                              color: tool.disabled ? "rgba(255,255,255,0.2)" : isHov ? "#4ade80" : "rgba(255,255,255,0.4)",
                              transition: "color 0.15s ease",
                            }}
                          />
                        </div>
                        <span
                          className="text-[12px] font-medium flex-1"
                          style={{
                            color: tool.disabled ? "rgba(255,255,255,0.25)" : isHov ? "white" : "rgba(255,255,255,0.7)",
                            transition: "color 0.15s ease",
                          }}
                        >
                          {tool.label}
                        </span>
                        {tool.disabled && (
                          <span
                            className="text-[9px] font-semibold px-1.5 py-0.5 rounded-full"
                            style={{
                              background: "rgba(255,255,255,0.05)",
                              color: "rgba(255,255,255,0.2)",
                              border: "1px solid rgba(255,255,255,0.08)",
                              fontFamily: "ui-monospace, monospace",
                              letterSpacing: "0.06em",
                            }}
                          >
                            Soon
                          </span>
                        )}
                      </>
                    );

                    if (tool.path && !tool.disabled) {
                      return (
                        <Link
                          key={tool.id}
                          to={tool.path}
                          onMouseEnter={() => setHoveredTool(tool.id)}
                          onMouseLeave={() => setHoveredTool(null)}
                          onClick={() => setToolsOpen(false)}
                          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left"
                          style={{
                            background: isHov ? "rgba(255,255,255,0.06)" : "transparent",
                            textDecoration: "none",
                            display: "flex",
                          }}
                          role="menuitem"
                        >
                          {itemContent}
                        </Link>
                      );
                    }

                    return (
                      <div
                        key={tool.id}
                        onMouseEnter={() => setHoveredTool(tool.id)}
                        onMouseLeave={() => setHoveredTool(null)}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-lg"
                        style={{
                          background: "transparent",
                          cursor: "not-allowed",
                          opacity: 0.6,
                        }}
                        role="menuitem"
                        aria-disabled="true"
                      >
                        {itemContent}
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="w-px h-4 mx-1.5" style={{ background: "rgba(255,255,255,0.08)" }} />

        {/* Launch App → Referencer */}
        <Link to="/referencer" style={{ textDecoration: "none" }}>
          <motion.div
            className="flex items-center gap-1.5 px-3.5 h-8 rounded-md text-[12px] font-semibold cursor-pointer"
            style={{
              background: "rgba(255,255,255,0.94)",
              color: "#08080a",
              letterSpacing: "-0.01em",
              boxShadow: "0 0 0 1px rgba(255,255,255,0.1)",
              fontFamily: "'DM Mono', ui-monospace, monospace",
            }}
            whileHover={{ boxShadow: "0 0 20px rgba(255,255,255,0.15), 0 0 0 1px rgba(255,255,255,0.2)" }}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.15 }}
          >
            Launch App
            <TbBolt size={12} strokeWidth={2.5} />
          </motion.div>
        </Link>

        <div className="w-px h-4 mx-1.5" style={{ background: "rgba(255,255,255,0.08)" }} />

        {/* ── User avatar / Sign in ── */}
        {user ? (
          <div ref={userMenuRef} className="relative">
            <motion.button
              onClick={() => setUserMenuOpen((p) => !p)}
              className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold select-none"
              style={{
                background: "rgba(74,222,128,0.15)",
                border: "1px solid rgba(74,222,128,0.3)",
                color: "#4ade80",
                fontFamily: "ui-monospace, monospace",
                letterSpacing: "0.04em",
              }}
              whileHover={{ background: "rgba(74,222,128,0.25)" }}
              whileTap={{ scale: 0.95 }}
              transition={{ duration: 0.15 }}
            >
              {initials}
            </motion.button>

            <AnimatePresence>
              {userMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0,  scale: 1    }}
                  exit={{    opacity: 0, y: -6, scale: 0.96 }}
                  transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute right-0 mt-2 w-52 rounded-xl overflow-hidden"
                  style={{
                    background: "rgba(14, 14, 18, 0.97)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    boxShadow: "0 0 0 1px rgba(0,0,0,0.5), 0 12px 40px rgba(0,0,0,0.7)",
                  }}
                >
                  {/* Email */}
                  <div className="px-4 py-3" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                    <div className="flex items-center gap-2 mb-0.5">
                      <TbUser size={11} style={{ color: "rgba(255,255,255,0.3)" }} />
                      <span className="text-[10px] uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.2)", fontFamily: "ui-monospace, monospace", letterSpacing: "0.1em" }}>
                        Signed in as
                      </span>
                    </div>
                    <p className="text-[12px] truncate" style={{ color: "rgba(255,255,255,0.7)", fontFamily: "'DM Sans', sans-serif" }}>
                      {user.email}
                    </p>
                  </div>

                  {/* Sign out */}
                  <div className="p-1.5">
                    <motion.button
                      onClick={() => { signOut(); setUserMenuOpen(false); }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-[12px]"
                      style={{ color: "rgba(252,165,165,0.8)", fontFamily: "'DM Sans', sans-serif" }}
                      whileHover={{ background: "rgba(239,68,68,0.08)", color: "rgba(252,165,165,1)" }}
                      transition={{ duration: 0.1 }}
                    >
                      <TbLogout size={13} />
                      Sign out
                    </motion.button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ) : (
          <motion.button
            onClick={openSignIn}
            className="flex items-center gap-1.5 px-3 h-8 rounded-md text-[12px] font-medium"
            style={{
              background: "rgba(255,255,255,0.06)",
              color: "rgba(255,255,255,0.7)",
              border: "1px solid rgba(255,255,255,0.1)",
              fontFamily: "'DM Sans', sans-serif",
              letterSpacing: "-0.01em",
            }}
            whileHover={{ background: "rgba(255,255,255,0.1)", color: "white" }}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.15 }}
          >
            Sign in
          </motion.button>
        )}
      </div>
    </motion.nav>

    {/* ── Auth Modal ── */}
    <AuthModal
      isOpen={authOpen}
      onClose={() => setAuthOpen(false)}
      defaultTab={authTab}
    />
  </>
  );
}