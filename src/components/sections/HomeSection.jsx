import { motion } from "framer-motion";
import NeonHeading from "../ui/NeonHeading";
import useCity from "../../hooks/useCity";
import { personal, stats } from "../../data/content";

const C = "#00f5ff";

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};
const item = {
  hidden:   { opacity: 0, y: 30 },
  visible:  { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

export function HomeSection() {
  const { navigateToSection } = useCity();

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="visible"
      style={{ maxWidth: 600, margin: "0 auto" }}
    >
      {/* ── Section heading ───────────────────────────────── */}
      <motion.div variants={item} style={{ marginBottom: 20 }}>
        <NeonHeading text="HOME.SYS" color={C} />
      </motion.div>

      {/* ── Hero block ────────────────────────────────────── */}
      <motion.div variants={item}>
        <span style={{
          fontSize: 10, fontFamily: "'Courier New', monospace",
          color: C, letterSpacing: 2, display: "block", marginBottom: 16,
        }}>
          [ PORTFOLIO v2.0 ]
        </span>
      </motion.div>

      <motion.h1 variants={item} style={{
        fontSize: "clamp(28px, 7vw, 36px)", fontWeight: 700,
        color: "#ffffff", marginBottom: 10,
        textShadow: `0 0 20px ${C}, 0 0 40px ${C}44`,
        lineHeight: 1.1,
      }}>
        {personal.name}
      </motion.h1>

      <motion.p variants={item} style={{
        fontSize: 13, color: C, letterSpacing: 1,
        fontFamily: "'Courier New', monospace", marginBottom: 16,
      }}>
        {personal.title}
      </motion.p>

      <motion.p variants={item} style={{
        fontSize: 14, color: "rgba(255,255,255,0.7)",
        lineHeight: 1.6, marginBottom: 24,
      }}>
        {personal.tagline}
      </motion.p>

      {/* CTA buttons */}
      <motion.div variants={item} style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <button
          onClick={() => navigateToSection("projects")}
          style={{
            padding: "12px 20px", borderRadius: 3, border: "none",
            background: C, color: "#0a0a1a",
            fontSize: 12, fontWeight: 700,
            fontFamily: "'Courier New', monospace",
            letterSpacing: 1, cursor: "pointer",
          }}
        >
          VIEW PROJECTS
        </button>
        <button
          onClick={() => navigateToSection("contact")}
          style={{
            padding: "12px 20px", borderRadius: 3,
            border: `1px solid ${C}`, background: "transparent",
            color: C, fontSize: 12, fontWeight: 700,
            fontFamily: "'Courier New', monospace",
            letterSpacing: 1, cursor: "pointer",
          }}
        >
          CONTACT ME
        </button>
      </motion.div>

      {/* ── Stats bar ─────────────────────────────────────── */}
      <motion.div variants={item} style={{
        display: "flex", marginTop: 32,
        border: `1px solid rgba(0,245,255,0.15)`,
        borderRadius: 6, overflow: "hidden",
      }}>
        {stats.map((s, i) => (
          <div key={s.label} style={{
            flex: 1, padding: "16px 8px", textAlign: "center",
            borderLeft: i > 0 ? "1px solid rgba(0,245,255,0.2)" : "none",
          }}>
            <div style={{ fontSize: 24, fontWeight: 700, color: C }}>{s.value}</div>
            <div style={{ fontSize: 10, color: "rgba(255,255,255,0.5)", marginTop: 4 }}>
              {s.label}
            </div>
          </div>
        ))}
      </motion.div>

      {/* ── Scroll indicator ──────────────────────────────── */}
      <motion.div variants={item} style={{
        display: "flex", flexDirection: "column",
        alignItems: "center", marginTop: 40, gap: 6,
      }}>
        <span style={{
          fontSize: 9, color: C, letterSpacing: 2,
          fontFamily: "'Courier New', monospace",
        }}>
          SCROLL TO EXPLORE
        </span>
        <motion.span
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
          style={{ fontSize: 16, color: C }}
        >↓</motion.span>
      </motion.div>
    </motion.div>
  );
}

export default HomeSection;
