import { useState } from "react";
import { motion } from "framer-motion";
import NeonHeading from "../ui/NeonHeading";
import { projects } from "../../data/content";

const C = "#b400ff";

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};
const item = {
  hidden:  { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

const FILTERS  = ["All", "Web", "AI", "Tools"];
const statusColor = { LIVE: "#00ff88", WIP: "#ffcc00" };

export function ProjectsSection() {
  const [activeFilter, setActiveFilter] = useState("All");

  const filtered = activeFilter === "All"
    ? projects
    : projects.filter(p => p.category === activeFilter);

  const handleProjectClick = (project) => {
    if (project.link) {
      window.open(project.link, "_blank", "noopener,noreferrer");
    } else {
      alert("Coming soon...");
    }
  };

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="visible"
      style={{ maxWidth: 640, margin: "0 auto" }}
    >
      {/* ── Heading ───────────────────────────────────────── */}
      <motion.div variants={item} style={{ marginBottom: 24 }}>
        <NeonHeading text="PROJECTS.EXE" color={C} />
      </motion.div>

      {/* ── Filter bar ────────────────────────────────────── */}
      <motion.div variants={item} style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
        {FILTERS.map(f => (
          <button
            key={f}
            onClick={() => setActiveFilter(f)}
            style={{
              padding: "6px 14px", borderRadius: 3, cursor: "pointer",
              fontSize: 11, fontFamily: "'Courier New', monospace",
              border: `1px solid ${f === activeFilter ? C : "rgba(180,0,255,0.2)"}`,
              background: f === activeFilter ? "rgba(180,0,255,0.2)" : "transparent",
              color: f === activeFilter ? C : "rgba(255,255,255,0.5)",
              transition: "all 0.2s",
            }}
          >
            {f}
          </button>
        ))}
      </motion.div>

      {/* ── Project cards ─────────────────────────────────── */}
      <div style={{ display: "grid", gap: 12 }}>
        {filtered.map(p => (
          <motion.div
            key={p.id}
            variants={item}
            whileHover={{ borderColor: C, boxShadow: `0 0 20px rgba(180,0,255,0.2)` }}
            style={{
              background: "#111133",
              border: "1px solid rgba(180,0,255,0.3)",
              borderRadius: 6, padding: 16,
              boxShadow: "0 0 15px rgba(180,0,255,0.1)",
              transition: "border-color 0.2s, box-shadow 0.2s",
            }}
          >
            {/* Top row */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{
                fontSize: 9, fontFamily: "'Courier New', monospace",
                color: "rgba(180,0,255,0.8)",
                border: "1px solid rgba(180,0,255,0.3)",
                borderRadius: 2, padding: "2px 6px",
              }}>
                {p.type}
              </span>
              <span style={{
                fontSize: 9, fontFamily: "'Courier New', monospace",
                color: statusColor[p.status],
                border: `1px solid ${statusColor[p.status]}44`,
                borderRadius: 2, padding: "2px 6px",
              }}>
                ● {p.status}
              </span>
            </div>

            <h3 style={{ fontSize: 16, fontWeight: 700, color: "#fff", margin: "8px 0 4px" }}>
              {p.name}
            </h3>
            <p style={{ fontSize: 12, color: "rgba(255,255,255,0.6)", lineHeight: 1.5, marginBottom: 10 }}>
              {p.description}
            </p>

            {/* Stack tags */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
              {p.stack.map(t => (
                <span key={t} style={{
                  fontSize: 10, fontFamily: "'Courier New', monospace",
                  color: C, border: `1px solid rgba(180,0,255,0.3)`,
                  borderRadius: 20, padding: "3px 8px",
                  background: "rgba(180,0,255,0.05)",
                }}>
                  {t}
                </span>
              ))}
            </div>

            {/* View link */}
            <div style={{ textAlign: "right" }}>
              <span
                onClick={() => handleProjectClick(p)}
                title={p.link ? "View project" : "Coming soon"}
                style={{
                  fontSize: 11, color: p.link ? C : "rgba(180,0,255,0.4)",
                  cursor: "pointer",
                  fontFamily: "'Courier New', monospace",
                }}
              >
                VIEW PROJECT →
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

export default ProjectsSection;
