import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Link } from "react-router-dom";
import { TbArrowRight } from "react-icons/tb";
import { stagger, fadeUp } from "../../animations/variants";
import { MANIFESTO_LINES, TEAM, STATS } from "../../data/aboutData";
import FadeUp from "../ui/FadeUp";
import TeamCard from "../ui/TeamCard";

// ─── Manifesto Block ──────────────────────────────────────────────────────────

function Manifesto() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <div ref={ref} className="max-w-3xl">
      {MANIFESTO_LINES.map((line, i) => (
        <motion.p
          key={i}
          variants={fadeUp}
          custom={i * 0.08}
          initial="hidden"
          animate={inView ? "visible" : "hidden"}
          className="leading-snug mb-3 last:mb-0"
          style={{
            fontFamily: "'DM Sans', sans-serif",
            fontWeight: i === 4 ? 800 : 400,
            fontSize: i === 0 ? "clamp(28px, 3.5vw, 44px)" : "clamp(16px, 1.8vw, 20px)",
            letterSpacing: i === 0 ? "-0.04em" : "-0.01em",
            color:
              i === 0
                ? "white"
                : i === 4
                ? "white"
                : "rgba(255,255,255,0.38)",
          }}
        >
          {line}
        </motion.p>
      ))}
    </div>
  );
}

// ─── Stats Bar ────────────────────────────────────────────────────────────────

function StatsBar() {
  return (
    <FadeUp delay={0.1}>
      <div
        className="grid grid-cols-2 md:grid-cols-4 rounded-2xl overflow-hidden"
        style={{ border: "1px solid rgba(255,255,255,0.07)" }}
      >
        {STATS.map((stat, i) => (
          <div
            key={stat.label}
            className="flex flex-col items-center justify-center py-8 px-4"
            style={{
              background: "rgba(14,14,18,0.7)",
              borderRight: i < STATS.length - 1 ? "1px solid rgba(255,255,255,0.06)" : "none",
            }}
          >
            <span
              className="font-black text-white mb-1"
              style={{
                fontSize: "clamp(28px, 3vw, 40px)",
                letterSpacing: "-0.05em",
                fontFamily: "'DM Sans', sans-serif",
              }}
            >
              {stat.value}
            </span>
            <span
              className="text-[11px] font-semibold uppercase"
              style={{
                color: "rgba(255,255,255,0.25)",
                fontFamily: "ui-monospace, monospace",
                letterSpacing: "0.1em",
              }}
            >
              {stat.label}
            </span>
          </div>
        ))}
      </div>
    </FadeUp>
  );
}

// ─── About Page ───────────────────────────────────────────────────────────────

export default function About() {
  return (
    <div
      className="min-h-screen"
      style={{ background: "#08080a", fontFamily: "'DM Sans', sans-serif" }}
    >
      {/* Grid texture */}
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

      <div className="relative z-10 pt-32 pb-24 px-6 lg:px-12 max-w-7xl mx-auto space-y-28">

        {/* ── Hero block ── */}
        <section>
          {/* Eyebrow */}
          <FadeUp>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-8"
              style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.09)",
              }}
            >
              <span
                className="text-[11px] font-semibold uppercase"
                style={{
                  color: "rgba(255,255,255,0.3)",
                  letterSpacing: "0.12em",
                  fontFamily: "ui-monospace, monospace",
                }}
              >
                About the Monolith
              </span>
            </div>
          </FadeUp>

          {/* Headline */}
          <FadeUp delay={0.05}>
            <h1
              className="font-black text-white leading-none mb-6"
              style={{
                fontSize: "clamp(48px, 7vw, 96px)",
                letterSpacing: "-0.05em",
                fontFamily: "'DM Sans', sans-serif",
              }}
            >
              We didn't ask
              <br />
              for permission.
            </h1>
          </FadeUp>

          <FadeUp delay={0.1}>
            <p
              className="text-[17px] leading-relaxed max-w-xl"
              style={{ color: "rgba(255,255,255,0.4)", fontFamily: "'DM Sans', sans-serif" }}
            >
              A small, obsessive team that got tired of the gap between what
              universities demand and what students actually have. So we closed it.
            </p>
          </FadeUp>
        </section>

        {/* ── Stats ── */}
        <section>
          <StatsBar />
        </section>

        {/* ── Manifesto ── */}
        <section>
          <FadeUp className="mb-10">
            <div className="flex items-center gap-3">
              <div className="h-px w-10" style={{ background: "rgba(255,255,255,0.1)" }} />
              <span
                className="text-[11px] font-semibold uppercase"
                style={{
                  color: "rgba(255,255,255,0.2)",
                  fontFamily: "ui-monospace, monospace",
                  letterSpacing: "0.12em",
                }}
              >
                Manifesto
              </span>
            </div>
          </FadeUp>
          <Manifesto />
        </section>

        {/* ── Team ── */}
        <section>
          <FadeUp className="mb-12">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-px w-10" style={{ background: "rgba(255,255,255,0.1)" }} />
              <span
                className="text-[11px] font-semibold uppercase"
                style={{
                  color: "rgba(255,255,255,0.2)",
                  fontFamily: "ui-monospace, monospace",
                  letterSpacing: "0.12em",
                }}
              >
                The Monolith
              </span>
            </div>
            <h2
              className="font-black text-white mb-3"
              style={{
                fontSize: "clamp(30px, 4vw, 52px)",
                letterSpacing: "-0.04em",
                fontFamily: "'DM Sans', sans-serif",
              }}
            >
              Four people.
              <br />
              <span style={{ color: "rgba(255,255,255,0.3)" }}>
                One unreasonable idea.
              </span>
            </h2>
          </FadeUp>

          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
          >
            {TEAM.map((member, i) => (
              <TeamCard key={member.id} member={member} index={i} />
            ))}
          </motion.div>
        </section>

        {/* ── Terminal CTA block ── */}
        <section>
          <FadeUp>
            <div
              className="rounded-2xl overflow-hidden"
              style={{
                background: "rgba(14,14,18,0.8)",
                border: "1px solid rgba(255,255,255,0.07)",
              }}
            >
              {/* Mac bar */}
              <div
                className="flex items-center gap-2 px-5 h-9"
                style={{
                  borderBottom: "1px solid rgba(255,255,255,0.05)",
                  background: "rgba(255,255,255,0.015)",
                }}
              >
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: "#ff5f57", opacity: 0.65 }} />
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: "#febc2e", opacity: 0.65 }} />
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: "#28c840", opacity: 0.65 }} />
                </div>
                <span
                  className="ml-4 text-[11px]"
                  style={{ color: "rgba(255,255,255,0.18)", fontFamily: "ui-monospace, monospace" }}
                >
                  monolith — zsh
                </span>
              </div>

              {/* Terminal body */}
              <div className="px-6 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
                <div>
                  <p
                    className="text-[13px] mb-1"
                    style={{ color: "#4ade80", fontFamily: "ui-monospace, monospace" }}
                  >
                    $ echo "ready to stop losing marks over formatting?"
                  </p>
                  <p
                    className="text-[13px]"
                    style={{ color: "rgba(255,255,255,0.25)", fontFamily: "ui-monospace, monospace" }}
                  >
                    → We thought so. Let&apos;s go.
                  </p>
                  <p
                    className="text-[13px] mt-2 flex items-center gap-1"
                    style={{ color: "rgba(255,255,255,0.15)", fontFamily: "ui-monospace, monospace" }}
                  >
                    <span style={{ color: "#4ade80" }}>▋</span>
                  </p>
                </div>

                <Link to="/referencer" style={{ textDecoration: "none", flexShrink: 0 }}>
                  <motion.div
                    className="flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-[13px] cursor-pointer"
                    style={{
                      background: "#4ade80",
                      color: "#030a05",
                      letterSpacing: "-0.01em",
                      fontFamily: "'DM Sans', sans-serif",
                      boxShadow: "0 0 0 1px rgba(74,222,128,0.4)",
                    }}
                    whileHover={{
                      boxShadow: "0 0 30px rgba(74,222,128,0.35), 0 0 0 1px rgba(74,222,128,0.5)",
                      scale: 1.02,
                    }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ duration: 0.15 }}
                  >
                    Try it Free
                    <TbArrowRight size={14} strokeWidth={2.5} />
                  </motion.div>
                </Link>
              </div>
            </div>
          </FadeUp>
        </section>

      </div>
    </div>
  );
}