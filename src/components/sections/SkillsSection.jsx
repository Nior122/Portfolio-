import { useState } from "react";
import { motion } from "framer-motion";
import NeonHeading from "../ui/NeonHeading";
import { skills } from "../../data/content";

const C = "#ff006e";

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};
const item = {
  hidden:  { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

function SkillBar({ name, level }) {
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
        <span style={{ fontSize: 12, color: "#fff" }}>{name}</span>
        <span style={{
          fontSize: 10, color: "rgba(255,0,110,0.6)",
          fontFamily: "'Courier New', monospace",
        }}>{level}%</span>
      </div>
      <div style={{
        height: 4, borderRadius: 2,
        background: "rgba(255,0,110,0.15)", overflow: "hidden",
      }}>
        <motion.div
          initial={{ width: "0%" }}
          animate={{ width: `${level}%` }}
          transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
          style={{
            height: "100%", borderRadius: 2,
            background: `linear-gradient(90deg, ${C}, rgba(255,0,110,0.4))`,
            boxShadow: `0 0 6px ${C}66`,
          }}
        />
      </div>
    </div>
  );
}

function Category({ name, items }) {
  const [open, setOpen] = useState(true);
  return (
    <motion.div variants={item} style={{ marginBottom: 20 }}>
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          width: "100%", display: "flex",
          justifyContent: "space-between", alignItems: "center",
          background: "none", border: "none", cursor: "pointer",
          padding: "8px 0",
          borderBottom: `1px solid rgba(255,0,110,0.2)`,
          marginBottom: open ? 12 : 0,
        }}
      >
        <span style={{
          fontSize: 11, fontFamily: "'Courier New', monospace",
          color: C, letterSpacing: 2,
        }}>
          {name}
        </span>
        <span style={{ fontSize: 12, color: C }}>{open ? "▾" : "▸"}</span>
      </button>
      {open && items.map(s => <SkillBar key={s.name} name={s.name} level={s.level} />)}
    </motion.div>
  );
}

export function SkillsSection() {
  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="visible"
      style={{ maxWidth: 600, margin: "0 auto" }}
    >
      {/* Heading */}
      <motion.div variants={item} style={{ marginBottom: 28 }}>
        <NeonHeading text="SKILLS.SYS" color={C} />
      </motion.div>

      {Object.entries(skills).map(([name, items]) => (
        <Category key={name} name={name} items={items} />
      ))}
    </motion.div>
  );
}

export default SkillsSection;
