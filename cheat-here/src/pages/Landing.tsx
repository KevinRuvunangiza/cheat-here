import Arsenal from "../components/sections/Arsenal";
import Hero from "../components/sections/Hero";
import SEO from "../components/SEO";

export default function LandingPage() {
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
