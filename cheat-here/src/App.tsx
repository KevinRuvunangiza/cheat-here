import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/layouts/Navbar";
import Footer from "./components/layouts/Footer";
import Hero from "./components/sections/Hero";
import Arsenal from "./components/sections/Arsenal";
import About from "./components/sections/About";
import ReferencerPage from "./pages/Referencer";

// ─── Page Wrappers ────────────────────────────────────────────────────────────

function LandingPage() {
  return (
    <>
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
        style={{ background: "#08080a", fontFamily: "'DM Sans', sans-serif", overflowX: "hidden" }}
      >
        {/* Google Fonts */}
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800;900&family=DM+Mono:wght@400;500&display=swap');
        `}</style>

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
          <Navbar />
          <Routes>
            <Route path="/"           element={<LandingPage />} />
            <Route path="/about"      element={<About />} />
            <Route path="/referencer" element={<ReferencerPage />} />
          </Routes>
          <Footer />
        </div>
      </div>
    </BrowserRouter>
    </AuthProvider>
  );
}