import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  TbChevronDown, TbBolt, TbLogout, TbUser, TbMenu2, TbX, TbLayoutDashboard,
} from "react-icons/tb";
import { useAuth } from "../../context/AuthContext";
import AuthModal from "../modals/AuthModal";
import { dropdownVariants } from "../../animations/variants";
import { NAV_TOOLS } from "../../data/landingData";

export default function Navbar() {
  const { user, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [authOpen,     setAuthOpen]     = useState(false);
  const [authTab,      setAuthTab]      = useState<"signin" | "signup">("signin");
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [toolsOpen,    setToolsOpen]    = useState(false);
  const [hoveredTool,  setHoveredTool]  = useState<string | null>(null);
  const [mobileOpen,   setMobileOpen]   = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const isActive  = (path: string) => location.pathname === path;
  const openSignIn = () => { setAuthTab("signin"); setAuthOpen(true); };
  const initials   = user?.email?.slice(0, 2).toUpperCase() ?? "??";

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node))
        setToolsOpen(false);
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node))
        setUserMenuOpen(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setToolsOpen(false); setMobileOpen(false); }
    };
    document.addEventListener("mousedown", handler);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("keydown", esc);
    };
  }, []);

  useEffect(() => { setToolsOpen(false); setMobileOpen(false); }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  // Shared tool row used in both desktop dropdown and mobile drawer
  const ToolRow = ({ tool }: { tool: typeof NAV_TOOLS[0] }) => {
    const Icon  = tool.icon;
    const isHov = hoveredTool === tool.id;
    const inner = (
      <>
        <div className="w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0"
          style={{ background: isHov ? "rgba(74,222,128,0.15)" : "rgba(255,255,255,0.05)", border: `1px solid ${isHov ? "rgba(74,222,128,0.25)" : "rgba(255,255,255,0.07)"}`, transition: "all 0.15s ease" }}>
          <Icon size={12} style={{ color: tool.disabled ? "rgba(255,255,255,0.2)" : isHov ? "#4ade80" : "rgba(255,255,255,0.4)", transition: "color 0.15s ease" }} />
        </div>
        <span className="text-[12px] font-medium flex-1" style={{ color: tool.disabled ? "rgba(255,255,255,0.25)" : isHov ? "white" : "rgba(255,255,255,0.7)", transition: "color 0.15s ease" }}>
          {tool.label}
        </span>
        {tool.disabled && (
          <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-full"
            style={{ background: "rgba(255,255,255,0.05)", color: "rgba(255,255,255,0.2)", border: "1px solid rgba(255,255,255,0.08)", fontFamily: "ui-monospace, monospace", letterSpacing: "0.06em" }}>
            Soon
          </span>
        )}
      </>
    );
    if (tool.path && !tool.disabled) {
      return (
        <Link to={tool.path} onMouseEnter={() => setHoveredTool(tool.id)} onMouseLeave={() => setHoveredTool(null)}
          onClick={() => { setToolsOpen(false); setMobileOpen(false); }}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg"
          style={{ background: isHov ? "rgba(255,255,255,0.06)" : "transparent", textDecoration: "none" }} role="menuitem">
          {inner}
        </Link>
      );
    }
    return (
      <div onMouseEnter={() => setHoveredTool(tool.id)} onMouseLeave={() => setHoveredTool(null)}
        className="w-full flex items-center gap-3 px-3 py-2 rounded-lg"
        style={{ background: "transparent", cursor: "not-allowed", opacity: 0.6 }} role="menuitem" aria-disabled="true">
        {inner}
      </div>
    );
  };

  return (
    <>
      <motion.nav
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 sm:px-6 h-14"
        style={{ background: "rgba(8,8,10,0.88)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)", borderBottom: "1px solid rgba(255,255,255,0.06)", fontFamily: "'DM Mono', ui-monospace, monospace" }}
      >
        {/* Logo */}
        <motion.div whileHover={{ opacity: 0.7 }} transition={{ duration: 0.15 }}>
          <Link to="/" className="font-bold text-[20px] text-white select-none" style={{ letterSpacing: "-0.03em", textDecoration: "none" }}>
            cheat<span style={{ color: "#4ade80" }}>here</span><span style={{ color: "rgba(255,255,255,0.2)" }}>.</span>
          </Link>
        </motion.div>

        {/* ── Desktop nav ── */}
        <div className="hidden md:flex items-center gap-1">
          <motion.div whileTap={{ scale: 0.97 }}>
            <Link to="/about" className="flex items-center px-3 h-8 rounded-md text-[12px] font-medium select-none"
              style={{ color: isActive("/about") ? "white" : "rgba(255,255,255,0.5)", background: isActive("/about") ? "rgba(255,255,255,0.07)" : "transparent", border: `1px solid ${isActive("/about") ? "rgba(255,255,255,0.1)" : "transparent"}`, letterSpacing: "0.01em", textDecoration: "none", transition: "all 0.15s ease" }}>
              About
            </Link>
          </motion.div>

          <div ref={dropdownRef} className="relative">
            <motion.button onClick={() => setToolsOpen((p) => !p)}
              className="flex items-center gap-1.5 px-3 h-8 rounded-md text-[12px] font-medium select-none cursor-pointer"
              style={{ color: toolsOpen ? "white" : "rgba(255,255,255,0.5)", background: toolsOpen ? "rgba(255,255,255,0.07)" : "transparent", border: `1px solid ${toolsOpen ? "rgba(255,255,255,0.1)" : "transparent"}`, letterSpacing: "0.01em" }}
              whileTap={{ scale: 0.97 }} aria-expanded={toolsOpen} aria-haspopup="true">
              Tools
              <motion.span animate={{ rotate: toolsOpen ? 180 : 0 }} transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }} className="flex items-center">
                <TbChevronDown size={12} strokeWidth={2.5} />
              </motion.span>
            </motion.button>

            <AnimatePresence>
              {toolsOpen && (
                <motion.div variants={dropdownVariants} initial="hidden" animate="visible" exit="exit"
                  className="absolute right-0 mt-2 w-52 rounded-xl overflow-hidden" role="menu"
                  style={{ background: "rgba(14,14,18,0.95)", backdropFilter: "blur(20px)", border: "1px solid rgba(255,255,255,0.08)", boxShadow: "0 0 0 1px rgba(0,0,0,0.5), 0 12px 40px rgba(0,0,0,0.7)" }}>
                  <div className="p-1.5">
                    {NAV_TOOLS.map((tool) => <ToolRow key={tool.id} tool={tool} />)}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="w-px h-4 mx-1.5" style={{ background: "rgba(255,255,255,0.08)" }} />

          <Link to="/referencer" style={{ textDecoration: "none" }}>
            <motion.div className="flex items-center gap-1.5 px-3.5 h-8 rounded-md text-[12px] font-semibold cursor-pointer"
              style={{ background: "rgba(255,255,255,0.94)", color: "#08080a", letterSpacing: "-0.01em", boxShadow: "0 0 0 1px rgba(255,255,255,0.1)", fontFamily: "'DM Mono', ui-monospace, monospace" }}
              whileHover={{ boxShadow: "0 0 20px rgba(255,255,255,0.15), 0 0 0 1px rgba(255,255,255,0.2)" }}
              whileTap={{ scale: 0.97 }} transition={{ duration: 0.15 }}>
              Launch App <TbBolt size={12} strokeWidth={2.5} />
            </motion.div>
          </Link>

          <div className="w-px h-4 mx-1.5" style={{ background: "rgba(255,255,255,0.08)" }} />

          {user ? (
            <div ref={userMenuRef} className="relative">
              <motion.button onClick={() => setUserMenuOpen((p) => !p)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold select-none"
                style={{ background: "rgba(74,222,128,0.15)", border: "1px solid rgba(74,222,128,0.3)", color: "#4ade80", fontFamily: "ui-monospace, monospace", letterSpacing: "0.04em" }}
                whileHover={{ background: "rgba(74,222,128,0.25)" }} whileTap={{ scale: 0.95 }} transition={{ duration: 0.15 }}>
                {initials}
              </motion.button>
              <AnimatePresence>
                {userMenuOpen && (
                  <motion.div initial={{ opacity: 0, y: -6, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.96 }}
                    transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }} className="absolute right-0 mt-2 w-52 rounded-xl overflow-hidden"
                    style={{ background: "rgba(14,14,18,0.97)", border: "1px solid rgba(255,255,255,0.08)", boxShadow: "0 0 0 1px rgba(0,0,0,0.5), 0 12px 40px rgba(0,0,0,0.7)" }}>
                    {/* Email header */}
                    <div className="px-4 py-3" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                      <div className="flex items-center gap-2 mb-0.5">
                        <TbUser size={11} style={{ color: "rgba(255,255,255,0.3)" }} />
                        <span className="text-[10px] uppercase" style={{ color: "rgba(255,255,255,0.2)", fontFamily: "ui-monospace, monospace", letterSpacing: "0.1em" }}>Signed in as</span>
                      </div>
                      <p className="text-[12px] truncate" style={{ color: "rgba(255,255,255,0.7)", fontFamily: "'DM Sans', sans-serif" }}>{user.email}</p>
                    </div>
                    {/* Menu items */}
                    <div className="p-1.5">
                      <motion.button
                        onClick={() => { navigate("/dashboard"); setUserMenuOpen(false); }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-[12px]"
                        style={{ color: "rgba(255,255,255,0.7)", fontFamily: "'DM Sans', sans-serif" }}
                        whileHover={{ background: "rgba(255,255,255,0.06)", color: "white" }} transition={{ duration: 0.1 }}>
                        <TbLayoutDashboard size={13} /> Dashboard
                      </motion.button>
                      <motion.button onClick={() => { signOut(); setUserMenuOpen(false); }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-[12px]"
                        style={{ color: "rgba(252,165,165,0.8)", fontFamily: "'DM Sans', sans-serif" }}
                        whileHover={{ background: "rgba(239,68,68,0.08)", color: "rgba(252,165,165,1)" }} transition={{ duration: 0.1 }}>
                        <TbLogout size={13} /> Sign out
                      </motion.button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <motion.button onClick={openSignIn}
              className="flex items-center gap-1.5 px-3 h-8 rounded-md text-[12px] font-medium"
              style={{ background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.7)", border: "1px solid rgba(255,255,255,0.1)", fontFamily: "'DM Sans', sans-serif", letterSpacing: "-0.01em" }}
              whileHover={{ background: "rgba(255,255,255,0.1)", color: "white" }} whileTap={{ scale: 0.97 }} transition={{ duration: 0.15 }}>
              Sign in
            </motion.button>
          )}
        </div>

        {/* ── Mobile right side ── */}
        <div className="flex md:hidden items-center gap-2">
          {user ? (
            <motion.button className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold"
              style={{ background: "rgba(74,222,128,0.15)", border: "1px solid rgba(74,222,128,0.3)", color: "#4ade80", fontFamily: "ui-monospace, monospace" }}
              whileTap={{ scale: 0.95 }}>
              {initials}
            </motion.button>
          ) : (
            <motion.button onClick={openSignIn} className="px-3 h-8 rounded-md text-[11px] font-medium"
              style={{ background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.7)", border: "1px solid rgba(255,255,255,0.1)", fontFamily: "'DM Sans', sans-serif" }}
              whileTap={{ scale: 0.97 }}>
              Sign in
            </motion.button>
          )}
          <motion.button onClick={() => setMobileOpen((p) => !p)}
            className="w-8 h-8 rounded-md flex items-center justify-center"
            style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.7)" }}
            whileTap={{ scale: 0.95 }} aria-label="Toggle menu">
            {mobileOpen ? <TbX size={16} /> : <TbMenu2 size={16} />}
          </motion.button>
        </div>
      </motion.nav>

      {/* ── Mobile Drawer ── */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div key="mob-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
              onClick={() => setMobileOpen(false)} className="fixed inset-0 z-40 md:hidden"
              style={{ background: "rgba(0,0,0,0.65)", backdropFilter: "blur(4px)" }} />

            <motion.div key="mob-drawer" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="fixed top-0 right-0 bottom-0 z-50 w-72 md:hidden flex flex-col"
              style={{ background: "rgba(10,10,14,0.98)", borderLeft: "1px solid rgba(255,255,255,0.07)", fontFamily: "'DM Mono', ui-monospace, monospace" }}>

              {/* Header */}
              <div className="flex items-center justify-between px-5 h-14" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                <span className="font-bold text-[16px] text-white" style={{ letterSpacing: "-0.03em" }}>
                  cheat<span style={{ color: "#4ade80" }}>here</span><span style={{ color: "rgba(255,255,255,0.2)" }}>.</span>
                </span>
                <motion.button onClick={() => setMobileOpen(false)} className="w-8 h-8 rounded-md flex items-center justify-center"
                  style={{ background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.5)" }} whileTap={{ scale: 0.95 }}>
                  <TbX size={16} />
                </motion.button>
              </div>

              {/* Body */}
              <div className="flex-1 overflow-y-auto p-4 space-y-1">
                <Link to="/" onClick={() => setMobileOpen(false)} className="flex items-center px-3 py-3 rounded-xl text-[13px] font-medium"
                  style={{ color: isActive("/") ? "white" : "rgba(255,255,255,0.5)", background: isActive("/") ? "rgba(255,255,255,0.07)" : "transparent", textDecoration: "none" }}>
                  Home
                </Link>
                <Link to="/about" onClick={() => setMobileOpen(false)} className="flex items-center px-3 py-3 rounded-xl text-[13px] font-medium"
                  style={{ color: isActive("/about") ? "white" : "rgba(255,255,255,0.5)", background: isActive("/about") ? "rgba(255,255,255,0.07)" : "transparent", textDecoration: "none" }}>
                  About
                </Link>

                <div className="pt-4 pb-1">
                  <p className="px-3 text-[10px] font-semibold uppercase mb-2" style={{ color: "rgba(255,255,255,0.2)", letterSpacing: "0.12em" }}>Tools</p>
                  {NAV_TOOLS.map((tool) => <ToolRow key={tool.id} tool={tool} />)}
                </div>
              </div>

              {/* Footer */}
              <div className="p-4 space-y-3" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                {user && (
                  <div className="px-3 py-2.5 rounded-xl" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                    <p className="text-[10px] uppercase mb-0.5" style={{ color: "rgba(255,255,255,0.2)", letterSpacing: "0.1em" }}>Signed in as</p>
                    <p className="text-[12px] truncate" style={{ color: "rgba(255,255,255,0.6)", fontFamily: "'DM Sans', sans-serif" }}>{user.email}</p>
                    <div className="mt-2 flex items-center gap-3">
                      <button
                        onClick={() => { navigate("/dashboard"); setMobileOpen(false); }}
                        className="text-[11px] flex items-center gap-1.5"
                        style={{ color: "rgba(74,222,128,0.8)", background: "none", border: "none", padding: 0, cursor: "pointer" }}>
                        <TbLayoutDashboard size={12} /> Dashboard
                      </button>
                      <button onClick={() => { signOut(); setMobileOpen(false); }} className="text-[11px] flex items-center gap-1.5" style={{ color: "rgba(252,165,165,0.7)", background: "none", border: "none", padding: 0, cursor: "pointer" }}>
                        <TbLogout size={12} /> Sign out
                      </button>
                    </div>
                  </div>
                )}
                <Link to="/referencer" onClick={() => setMobileOpen(false)} style={{ textDecoration: "none" }}>
                  <motion.div className="w-full flex items-center justify-center gap-2 h-11 rounded-xl text-[13px] font-semibold"
                    style={{ background: "#4ade80", color: "#030a05", letterSpacing: "-0.01em" }} whileTap={{ scale: 0.97 }}>
                    Launch App <TbBolt size={14} />
                  </motion.div>
                </Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} defaultTab={authTab} />
    </>
  );
}