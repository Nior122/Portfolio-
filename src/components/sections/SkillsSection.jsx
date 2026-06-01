import { motion } from "framer-motion";
import content from "../../data/content";

export default function SkillsSection() {
  return (
    <div className="max-w-2xl mx-auto px-8 py-12 flex flex-col gap-8">
      <motion.h2
        className="text-3xl font-bold tracking-widest"
        style={{ color: "#ff006e", textShadow: "0 0 20px #ff006e88" }}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
      >
        // SKILLS
      </motion.h2>
      <div className="flex flex-col gap-6">
        {content.skills.categories.map((cat, i) => (
          <motion.div
            key={cat.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.15 }}
          >
            <h3 className="text-xs tracking-widest mb-3" style={{ color: "#ff006e77" }}>
              {cat.name.toUpperCase()}
            </h3>
            <div className="flex flex-wrap gap-2">
              {cat.items.map((skill) => (
                <motion.span
                  key={skill}
                  className="px-3 py-1.5 rounded border text-xs font-bold tracking-wide"
                  style={{
                    borderColor: "#ff006e44",
                    color: "#ff006e",
                    backgroundColor: "#ff006e11",
                  }}
                  whileHover={{
                    scale: 1.08,
                    boxShadow: "0 0 12px #ff006e88",
                    borderColor: "#ff006e",
                  }}
                >
                  {skill}
                </motion.span>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
