import { Helmet } from "react-helmet-async";

// ─── Types ────────────────────────────────────────────────────────────────────

interface SEOProps {
  /** Page title — will be appended with " | CheatHere" unless it already contains it */
  title?: string;
  /** Meta description — keep under 160 chars */
  description?: string;
  /** Canonical URL for this page, e.g. "https://cheathere.co.za/referencer" */
  canonicalUrl?: string;
  /** Absolute URL to the OG image (1200×630px ideal) */
  ogImage?: string;
  /** "website" for landing pages, "article" for content pages */
  ogType?: "website" | "article";
  /** Set to true on the homepage to suppress title suffix */
  isHomepage?: boolean;
}

// ─── Defaults ─────────────────────────────────────────────────────────────────

const SITE_NAME    = "CheatHere";
const SITE_URL     = "https://cheathere.co.za";
const DEFAULT_OG   = `${SITE_URL}/og-image.png`;
const TWITTER_HANDLE = "@cheathere_app";

const DEFAULT_TITLE =
  "CheatHere — Free Harvard Referencing & Student Toolkit";

const DEFAULT_DESCRIPTION =
  "Free Harvard referencing generator, AI detector & humanizer built for South African students. Stop losing marks. Start winning. 100% free, no signup required.";

// ─── Component ────────────────────────────────────────────────────────────────

export default function SEO({
  title,
  description = DEFAULT_DESCRIPTION,
  canonicalUrl,
  ogImage = DEFAULT_OG,
  ogType = "website",
  isHomepage = false,
}: SEOProps) {
  const resolvedTitle = isHomepage
    ? (title ?? DEFAULT_TITLE)
    : title
    ? `${title} | ${SITE_NAME}`
    : DEFAULT_TITLE;

  const resolvedCanonical = canonicalUrl ?? SITE_URL;

  return (
    <Helmet>
      {/* ── Primary ── */}
      <title>{resolvedTitle}</title>
      <meta name="description"                content={description} />
      <link rel="canonical"                   href={resolvedCanonical} />

      {/* ── Indexing ── */}
      <meta name="robots"        content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1" />
      <meta name="author"        content="CheatHere" />
      <meta name="theme-color"   content="#08080a" />

      {/* ── Open Graph ── */}
      <meta property="og:type"         content={ogType} />
      <meta property="og:site_name"    content={SITE_NAME} />
      <meta property="og:title"        content={resolvedTitle} />
      <meta property="og:description"  content={description} />
      <meta property="og:url"          content={resolvedCanonical} />
      <meta property="og:image"        content={ogImage} />
      <meta property="og:image:width"  content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt"    content={resolvedTitle} />
      <meta property="og:locale"       content="en_ZA" />

      {/* ── Twitter / X Card ── */}
      <meta name="twitter:card"        content="summary_large_image" />
      <meta name="twitter:site"        content={TWITTER_HANDLE} />
      <meta name="twitter:creator"     content={TWITTER_HANDLE} />
      <meta name="twitter:title"       content={resolvedTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image"       content={ogImage} />
    </Helmet>
  );
}