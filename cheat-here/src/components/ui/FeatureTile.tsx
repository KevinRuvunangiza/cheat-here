import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { TbArrowRight } from "react-icons/tb";
import { fadeUp } from "../../animations/variants";
import type { FeatureCard } from "../../types";

interface FeatureTileProps {
  feature: FeatureCard;
  index: number;
}

export default function FeatureTile({ feature, index }: FeatureTileProps) {
  const Icon = feature.icon;
  const isLive = feature.status === "LIVE NOW";
  const isWide = feature.span === "wide";

  return (
    <motion.div
      variants={fadeUp}
      custom={index * 0.08}
      className={`relative rounded-2xl overflow-hidden group ${isWide ? "md:col-span-2 lg:col-span-2" : ""}`}
      style={{
        background: "rgba(14, 14, 18, 0.8)",
        border: `1px solid ${isLive ? "rgba(74,222,128,0.15)" : "rgba(255,255,255,0.07)"}`,
        backdropFilter: "blur(12px)",
      }}
      whileHover={{
        borderColor: isLive ? "rgba(74,222,128,0.3)" : "rgba(255,255,255,0.14)",
        background: "rgba(18, 18, 24, 0.9)",
      }}
      transition={{ duration: 0.2 }}
    >
      {/* Live glow overlay */}
      {isLive && (
        <div
          className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          style={{
            background: "radial-gradient(ellipse at top left, rgba(74,222,128,0.05) 0%, transparent 60%)",
          }}
        />
      )}

      {/* Mac titlebar */}
      <div
        className="flex items-center gap-2 px-4 h-8"
        style={{
          borderBottom: "1px solid rgba(255,255,255,0.05)",
          background: "rgba(255,255,255,0.015)",
        }}
      >
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full" style={{ background: "#ff5f57", opacity: 0.7 }} />
          <div className="w-2.5 h-2.5 rounded-full" style={{ background: "#febc2e", opacity: 0.7 }} />
          <div className="w-2.5 h-2.5 rounded-full" style={{ background: "#28c840", opacity: 0.7 }} />
        </div>
        <div className="ml-auto">
          <span
            className="text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full"
            style={{
              color: feature.statusColor,
              background: `${feature.statusColor}18`,
              border: `1px solid ${feature.statusColor}30`,
              letterSpacing: "0.1em",
              fontFamily: "ui-monospace, monospace",
            }}
          >
            {feature.status}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center mb-5"
          style={{
            background: isLive ? "rgba(74,222,128,0.1)" : "rgba(255,255,255,0.05)",
            border: `1px solid ${isLive ? "rgba(74,222,128,0.2)" : "rgba(255,255,255,0.08)"}`,
          }}
        >
          <Icon size={18} style={{ color: isLive ? "#4ade80" : "rgba(255,255,255,0.5)" }} />
        </div>

        <div className="flex items-center gap-2.5 mb-2 flex-wrap">
          <h3
            className="font-bold text-white text-[16px]"
            style={{ letterSpacing: "-0.02em", fontFamily: "'DM Sans', sans-serif" }}
          >
            {feature.title}
          </h3>
          {feature.badge && (
            <span
              className="text-[9px] font-bold px-2 py-0.5 rounded-full uppercase"
              style={{
                background: "rgba(74,222,128,0.15)",
                color: "#4ade80",
                border: "1px solid rgba(74,222,128,0.25)",
                letterSpacing: "0.08em",
                fontFamily: "ui-monospace, monospace",
              }}
            >
              {feature.badge}
            </span>
          )}
        </div>

        <p
          className="font-semibold text-[13px] mb-2.5"
          style={{
            color: isLive ? "#4ade80" : "rgba(255,255,255,0.5)",
            fontFamily: "'DM Sans', sans-serif",
          }}
        >
          {feature.tagline}
        </p>

        <p
          className="text-[13px] leading-relaxed"
          style={{ color: "rgba(255,255,255,0.35)", fontFamily: "'DM Sans', sans-serif" }}
        >
          {feature.body}
        </p>

        {feature.path && (
          <Link to={feature.path} style={{ textDecoration: "none" }}>
            <motion.div
              className="mt-5 flex items-center gap-1.5 text-[11px] font-semibold cursor-pointer w-fit"
              style={{ color: isLive ? "#4ade80" : feature.statusColor, fontFamily: "'DM Sans', sans-serif" }}
              whileHover={{ gap: "8px" } as never}
              transition={{ duration: 0.15 }}
            >
              {isLive ? "Use it now" : "Try it out"} <TbArrowRight size={12} />
            </motion.div>
          </Link>
        )}
      </div>
    </motion.div>
  );
}