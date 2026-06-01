import { motion } from "framer-motion";
import content from "../../data/content";

export default function AboutSection() {
  const { summary, interests } = content.about;
  return (
    <div className="max-w-2xl mx-auto px-8 py-12 flex flex-col gap-8">
      <motion.h2
        className="text-3xl font-bold tracking-widest"
        style={{ color: "#00ff88", textShadow: "0 0 20px #00ff8888" }}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
      >
        // ABOUT ME
      </motion.h2>
      <motion.p
        className="text-sm leading-relaxed"
        style={{ color: "#8888bb" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        {summary}
      </motion.p>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <h3 className="text-xs tracking-widest mb-3" style={{ color: "#00ff8877" }}>
          INTERESTS
        </h3>
        <div className="flex flex-wrap gap-2">
          {interests.map((interest) => (
            <span
              key={interest}
              className="px-3 py-1 rounded-full text-xs border"
              style={{ borderColor: "#00ff8844", color: "#00ff88", backgroundColor: "#00ff8811" }}
            >
              {interest}
            </span>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
