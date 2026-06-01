import { motion } from "framer-motion";
import NeonHeading from "../ui/NeonHeading";
import { personal } from "../../data/content";

const C = "#00ff88";

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};
const item = {
  hidden:  { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

const terminalLines = [
  "> initializing profile...",
  `> name: ${personal.name}`,
  "> role: Web Dev + AI Builder + Vibe Coder",
  `> location: ${personal.location}`,
  `> status: ${personal.status}`,
  "> loading bio...",
  `> ${personal.bio}`,
];

export function AboutSection() {
  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="visible"
      style={{ maxWidth: 600, margin: "0 auto" }}
    >
      {/* ── Heading ───────────────────────────────────────── */}
      <motion.div variants={item} style={{ marginBottom: 24 }}>
        <NeonHeading text="ABOUT.ME" color={C} />
      </motion.div>

      {/* ── Terminal block ────────────────────────────────── */}
      <motion.div variants={item} style={{
        background: "#0a0a1a", border: `1px solid rgba(0,255,136,0.3)`,
        borderRadius: 6, padding: 16, marginBottom: 24,
      }}>
        {/* Traffic-light dots */}
        <div style={{ display: "flex", gap: 6, marginBottom: 12 }}>
          {["#ff5f57", "#febc2e", "#28c840"].map(c => (
            <div key={c} style={{ width: 8, height: 8, borderRadius: "50%", background: c }} />
          ))}
        </div>
        {terminalLines.map((line, i) => (
          <div key={i} style={{
            fontSize: 12, color: C,
            fontFamily: "'Courier New', monospace", lineHeight: 1.8,
          }}>
            {line}
            {i === terminalLines.length - 1 && (
              <motion.span
                animate={{ opacity: [1, 0, 1] }}
                transition={{ duration: 0.8, repeat: Infinity }}
                style={{ marginLeft: 2 }}
              >|</motion.span>
            )}
          </div>
        ))}
      </motion.div>

      {/* ── Core traits ───────────────────────────────────── */}
      <motion.div variants={item} style={{ marginBottom: 24 }}>
        <p style={{
          fontSize: 11, letterSpacing: 3, color: C,
          fontFamily: "'Courier New', monospace", marginBottom: 12,
        }}>
          CORE TRAITS
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {["Problem Solver", "Fast Builder", "AI-Native",
            "Detail Oriented", "Self-Taught", "Entrepreneur Mindset"].map(t => (
            <span key={t} style={{
              padding: "6px 12px",
              border: `1px solid rgba(0,255,136,0.4)`,
              borderRadius: 20, fontSize: 11, color: C,
              background: "rgba(0,255,136,0.05)",
              fontFamily: "'Courier New', monospace",
            }}>
              {t}
            </span>
          ))}
        </div>
      </motion.div>

      {/* ── Quick facts ───────────────────────────────────── */}
      <motion.div variants={item}>
        <p style={{
          fontSize: 11, letterSpacing: 3, color: C,
          fontFamily: "'Courier New', monospace", marginBottom: 12,
        }}>
          QUICK FACTS
        </p>
        {[
          { icon: "⚡", label: "Stack",      value: "React · Next.js · TypeScript" },
          { icon: "🌍", label: "Location",   value: personal.location              },
          { icon: "🛠️", label: "Specialty",  value: "Vibe Coding & AI Products"   },
          { icon: "📬", label: "Available",  value: personal.availableFor.join(" · ") },
        ].map(f => (
          <div key={f.label} style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 8 }}>
            <span style={{ fontSize: 14 }}>{f.icon}</span>
            <span style={{
              fontSize: 11, color: C,
              fontFamily: "'Courier New', monospace", minWidth: 80,
            }}>
              {f.label}:
            </span>
            <span style={{ fontSize: 13, color: "rgba(255,255,255,0.75)" }}>
              {f.value}
            </span>
          </div>
        ))}
      </motion.div>
    </motion.div>
  );
}

export default AboutSection;
