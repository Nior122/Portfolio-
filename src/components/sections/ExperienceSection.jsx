import { motion } from "framer-motion";
import content from "../../data/content";

export default function ExperienceSection() {
  return (
    <div className="max-w-2xl mx-auto px-8 py-12 flex flex-col gap-8">
      <motion.h2
        className="text-3xl font-bold tracking-widest"
        style={{ color: "#b400ff", textShadow: "0 0 20px #b400ff88" }}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
      >
        // EXPERIENCE
      </motion.h2>
      <div className="flex flex-col gap-6">
        {content.experience.map((exp, i) => (
          <motion.div
            key={exp.role}
            className="relative pl-6 border-l-2"
            style={{ borderColor: "#b400ff44" }}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.15 }}
          >
            {/* Timeline dot */}
            <div
              className="absolute -left-2 top-1 w-3 h-3 rounded-full"
              style={{ backgroundColor: "#b400ff", boxShadow: "0 0 8px #b400ff" }}
            />
            <p className="text-xs mb-1" style={{ color: "#b400ff77" }}>
              {exp.period}
            </p>
            <h3 className="text-base font-bold" style={{ color: "#b400ff" }}>
              {exp.role}
            </h3>
            <p className="text-sm mb-2" style={{ color: "#8888bb" }}>
              {exp.company}
            </p>
            <ul className="flex flex-col gap-1">
              {exp.highlights.map((h) => (
                <li key={h} className="text-xs" style={{ color: "#6666aa" }}>
                  → {h}
                </li>
              ))}
            </ul>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
