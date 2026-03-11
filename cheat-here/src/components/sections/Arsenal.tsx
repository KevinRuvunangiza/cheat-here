import { motion } from "framer-motion";
import { stagger } from "../../animations/variants";
import { FEATURES } from "../../data/landingData";
import FadeUp from "../ui/Fadeup";
import FeatureTile from "../ui/FeatureTile";

export default function Arsenal() {
  return (
    <section id="arsenal" className="relative py-20 sm:py-28 lg:py-32 px-4 sm:px-6 lg:px-12">
      <div className="max-w-7xl mx-auto">

        {/* Section header */}
        <FadeUp className="mb-10 sm:mb-14">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-px w-10" style={{ background: "rgba(255,255,255,0.1)" }} />
            <span
              className="text-[11px] font-semibold uppercase"
              style={{
                color: "rgba(255,255,255,0.25)",
                fontFamily: "ui-monospace, monospace",
                letterSpacing: "0.12em",
              }}
            >
              The Arsenal
            </span>
          </div>
          <h2
            className="font-black text-white mb-3"
            style={{
              fontSize: "clamp(28px, 5vw, 52px)",
              letterSpacing: "-0.04em",
              fontFamily: "'DM Sans', sans-serif",
            }}
          >
            Your Unfair Advantage.
          </h2>
          <p
            className="text-[15px] sm:text-[16px]"
            style={{ color: "rgba(255,255,255,0.35)", fontFamily: "'DM Sans', sans-serif" }}
          >
            Tools your lecturers hope you&apos;ll never find.
          </p>
        </FadeUp>

        {/* Bento grid */}
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4"
        >
          {FEATURES.map((feature, i) => (
            <FeatureTile key={feature.id} feature={feature} index={i} />
          ))}
        </motion.div>
      </div>
    </section>
  );
}