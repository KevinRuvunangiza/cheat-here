import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/layouts/Navbar";
import LegalFooter from "./components/layouts/LegalFooter";
import Hero from "./components/sections/Hero";
import Arsenal from "./components/sections/Arsenal";
import About from "./components/sections/About";
import ReferencerPage from "./pages/Referencer";
import DashboardPage from "./pages/DashBoard";
import SEO from "./components/SEO";
import PostHogPageTracker from "./components/PostHogPageTracker";
import ProtectedRoute from "./components/ProtectedRoute";

const AIDetector = lazy(() => import("./pages/AIDetector"));

// ─── Page Wrappers ────────────────────────────────────────────────────────────

function LandingPage() {
  return (
    <>
      <SEO
        isHomepage
        title="CheatHere — Free Harvard Referencing & Student Toolkit"
        description="Free Harvard referencing generator, AI detector & humanizer for SA university students. Stop losing marks on formatting. Start now — no signup needed."
        canonicalUrl="https://cheathere.co.za"
      />
      <Hero />
      <Arsenal />
    </>
  );
}

// ─── App Shell ────────────────────────────────────────────────────────────────

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div
          className="min-h-screen"
          style={{
            background: "#08080a",
            fontFamily: "'DM Sans', sans-serif",
            overflowX: "hidden",
          }}
        >
          {/* Grid texture — persists across all pages */}
          <div
            className="fixed inset-0 pointer-events-none z-0"
            style={{
              backgroundImage: `
              linear-gradient(rgba(255,255,255,0.015) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.015) 1px, transparent 1px)
            `,
              backgroundSize: "72px 72px",
            }}
          />

          <div className="relative z-10">
            <PostHogPageTracker />
            <Navbar />
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/about" element={<About />} />
              <Route path="/referencer" element={<ReferencerPage />} />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/detector"
                element={
                  <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-[#666666] text-sm">Loading AI Detector…</div>}>
                    <AIDetector />
                  </Suspense>
                }
              />
            </Routes>
            <LegalFooter />
          </div>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
