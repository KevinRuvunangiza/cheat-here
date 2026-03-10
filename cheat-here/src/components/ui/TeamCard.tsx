import { useState } from "react";
import { motion } from "framer-motion";
import { fadeUp } from "../../animations/variants";
import type { TeamMember } from "../../data/aboutData";

interface TeamCardProps {
  member: TeamMember;
  index: number;
}

export default function TeamCard({ member, index }: TeamCardProps) {
  const [hovered, setHovered] = useState(false);
  const Icon = member.icon;

  return (
    <motion.div
      variants={fadeUp}
      custom={index * 0.1}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative rounded-2xl overflow-hidden group"
      style={{
        background: "rgba(14, 14, 18, 0.8)",
        border: `1px solid ${hovered ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.07)"}`,
        transition: "border-color 0.2s ease",
      }}
    >
      {/* Hover glow */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        animate={{ opacity: hovered ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        style={{
          background: "radial-gradient(ellipse at top left, rgba(255,255,255,0.03) 0%, transparent 60%)",
        }}
      />

      {/* Mac titlebar */}
      <div
        className="flex items-center gap-2 px-4 h-8"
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
          className="ml-auto text-[10px] font-medium"
          style={{
            color: "rgba(255,255,255,0.18)",
            fontFamily: "ui-monospace, monospace",
            letterSpacing: "0.04em",
          }}
        >
          monolith/{member.handle}
        </span>
      </div>

      {/* Body */}
      <div className="p-6">
        {/* Index + Icon */}
        <div className="flex items-start justify-between mb-5">
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center"
            style={{
              background: hovered ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.04)",
              border: `1px solid ${hovered ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.07)"}`,
              transition: "all 0.2s ease",
            }}
          >
            <Icon
              size={20}
              style={{
                color: hovered ? "white" : "rgba(255,255,255,0.45)",
                transition: "color 0.2s ease",
              }}
            />
          </div>
          <span
            className="text-[11px] font-bold"
            style={{
              color: "rgba(255,255,255,0.12)",
              fontFamily: "ui-monospace, monospace",
              letterSpacing: "0.04em",
            }}
          >
            _{member.id}
          </span>
        </div>

        {/* Handle + Role */}
        <div className="mb-3">
          <h3
            className="font-black text-white mb-0.5"
            style={{
              fontSize: 20,
              letterSpacing: "-0.03em",
              fontFamily: "'DM Sans', sans-serif",
            }}
          >
            @{member.handle}
          </h3>
          <p
            className="text-[11px] font-semibold uppercase"
            style={{
              color: "rgba(255,255,255,0.3)",
              fontFamily: "ui-monospace, monospace",
              letterSpacing: "0.1em",
            }}
          >
            {member.role}
          </p>
        </div>

        {/* Bio */}
        <p
          className="text-[13px] leading-relaxed mb-5"
          style={{
            color: "rgba(255,255,255,0.4)",
            fontFamily: "'DM Sans', sans-serif",
          }}
        >
          {member.bio}
        </p>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5">
          {member.tags.map((tag) => (
            <span
              key={tag}
              className="text-[10px] font-medium px-2 py-0.5 rounded-full"
              style={{
                background: "rgba(255,255,255,0.05)",
                color: "rgba(255,255,255,0.35)",
                border: "1px solid rgba(255,255,255,0.08)",
                fontFamily: "ui-monospace, monospace",
                letterSpacing: "0.04em",
              }}
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}