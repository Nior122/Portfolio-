import { useState } from "react";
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

const inputStyle = {
  width: "100%",
  background: "#0a0a1a",
  border: `1px solid rgba(0,255,136,0.3)`,
  borderRadius: 4, color: "#fff",
  padding: "12px 16px",
  fontFamily: "'Courier New', monospace", fontSize: 13,
  outline: "none", boxSizing: "border-box",
  transition: "border-color 0.2s, box-shadow 0.2s",
};

const labelStyle = {
  fontSize: 10, color: C, letterSpacing: 2,
  fontFamily: "'Courier New', monospace",
  display: "block", marginBottom: 6,
};

export function ContactSection() {
  const [sent, setSent] = useState(false);

  const handleFocus = (e) => {
    e.target.style.borderColor = C;
    e.target.style.boxShadow = `0 0 8px rgba(0,255,136,0.2)`;
  };
  const handleBlur = (e) => {
    e.target.style.borderColor = "rgba(0,255,136,0.3)";
    e.target.style.boxShadow = "none";
  };

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="visible"
      style={{ maxWidth: 560, margin: "0 auto" }}
    >
      {/* ── Heading ───────────────────────────────────────── */}
      <motion.div variants={item} style={{ marginBottom: 24 }}>
        <NeonHeading text="CONTACT.INIT" color={C} />
      </motion.div>

      {/* ── Status badge ──────────────────────────────────── */}
      <motion.div variants={item} style={{
        display: "flex", alignItems: "center", gap: 8, marginBottom: 24,
      }}>
        <motion.div
          animate={{ scale: [1, 1.5, 1], opacity: [1, 0, 1] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          style={{
            width: 8, height: 8, borderRadius: "50%",
            background: C, boxShadow: `0 0 6px ${C}`, flexShrink: 0,
          }}
        />
        <span style={{
          fontSize: 11, color: C,
          fontFamily: "'Courier New', monospace", letterSpacing: 1,
        }}>
          AVAILABLE FOR WORK
        </span>
      </motion.div>

      {/* ── Form ──────────────────────────────────────────── */}
      <motion.div variants={item} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {[
          { label: "NAME ↓",    type: "text",  placeholder: "YOUR NAME"  },
          { label: "EMAIL ↓",   type: "email", placeholder: "YOUR EMAIL" },
          { label: "SUBJECT ↓", type: "text",  placeholder: "SUBJECT"    },
        ].map(f => (
          <div key={f.label}>
            <label style={labelStyle}>{f.label}</label>
            <input
              type={f.type}
              placeholder={f.placeholder}
              style={inputStyle}
              onFocus={handleFocus}
              onBlur={handleBlur}
            />
          </div>
        ))}

        <div>
          <label style={labelStyle}>MESSAGE ↓</label>
          <textarea
            placeholder="YOUR MESSAGE"
            style={{ ...inputStyle, height: 120, resize: "vertical" }}
            onFocus={handleFocus}
            onBlur={handleBlur}
          />
        </div>

        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={() => setSent(true)}
          style={{
            width: "100%", height: 48,
            background: sent
              ? "rgba(0,255,136,0.15)"
              : "linear-gradient(135deg, rgba(0,255,136,0.2), rgba(0,255,136,0.05))",
            border: `1px solid ${C}`,
            borderRadius: 4, color: C,
            fontSize: 12, fontWeight: 700,
            fontFamily: "'Courier New', monospace",
            letterSpacing: 2, cursor: "pointer",
            transition: "background 0.3s",
          }}
        >
          {sent ? "✓ MESSAGE SENT" : "TRANSMIT MESSAGE →"}
        </motion.button>
      </motion.div>

      {/* ── Direct links ──────────────────────────────────── */}
      <motion.div variants={item} style={{
        display: "flex", gap: 8, flexWrap: "wrap", marginTop: 24,
      }}>
        <button
          onClick={() => window.open(personal.twitter, "_blank", "noopener,noreferrer")}
          style={{
            border: `1px solid rgba(0,255,136,0.3)`,
            padding: "10px 16px", borderRadius: 3,
            fontSize: 11, fontFamily: "'Courier New', monospace",
            color: C, cursor: "pointer", background: "transparent",
          }}
        >
          TWITTER / X
        </button>
        <button
          onClick={() => window.open(personal.github, "_blank", "noopener,noreferrer")}
          style={{
            border: `1px solid rgba(0,255,136,0.3)`,
            padding: "10px 16px", borderRadius: 3,
            fontSize: 11, fontFamily: "'Courier New', monospace",
            color: C, cursor: "pointer", background: "transparent",
          }}
        >
          GITHUB
        </button>
        <button
          onClick={() => { window.location.href = `mailto:${personal.email}`; }}
          style={{
            border: `1px solid rgba(0,255,136,0.3)`,
            padding: "10px 16px", borderRadius: 3,
            fontSize: 11, fontFamily: "'Courier New', monospace",
            color: C, cursor: "pointer", background: "transparent",
          }}
        >
          EMAIL
        </button>
      </motion.div>
    </motion.div>
  );
}

export default ContactSection;
