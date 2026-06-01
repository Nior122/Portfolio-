import { motion } from "framer-motion";
import NeonHeading from "../ui/NeonHeading";
import { experience } from "../../data/content";

const C = "#b400ff";

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.15 } },
};
const item = {
  hidden:  { opacity: 0, x: -20 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

export function ExperienceSection() {
  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="visible"
      style={{ maxWidth: 600, margin: "0 auto" }}
    >
      {/* ── Heading ───────────────────────────────────────── */}
      <motion.div variants={item} style={{ marginBottom: 32 }}>
        <NeonHeading text="EXPERIENCE.LOG" color={C} />
      </motion.div>

      {/* ── Vertical timeline ─────────────────────────────── */}
      <div style={{ position: "relative", paddingLeft: 32 }}>
        {/* Vertical line */}
        <div style={{
          position: "absolute", left: 8, top: 0, bottom: 0,
          width: 2, background: `rgba(180,0,255,0.3)`, borderRadius: 1,
        }} />

        {experience.map((e, i) => (
          <motion.div key={i} variants={item} style={{ position: "relative", marginBottom: 32 }}>
            {/* Timeline dot */}
            <div style={{
              position: "absolute", left: -28, top: 4,
              width: 10, height: 10, borderRadius: "50%",
              background: C,
              boxShadow: `0 0 8px ${C}, 0 0 16px ${C}44`,
            }} />

            <span style={{
              fontSize: 10, color: "#00f5ff",
              fontFamily: "'Courier New', monospace",
              display: "block", marginBottom: 4,
            }}>
              {e.year}
            </span>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: "#fff", marginBottom: 2 }}>
              {e.role}
            </h3>
            <p style={{
              fontSize: 13, color: C, marginBottom: 6,
              fontFamily: "'Courier New', monospace",
            }}>
              {e.company}
            </p>
            <p style={{ fontSize: 12, color: "rgba(255,255,255,0.6)", lineHeight: 1.6 }}>
              {e.description}
            </p>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

export default ExperienceSection;
