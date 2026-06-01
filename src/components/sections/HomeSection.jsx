import { motion } from "framer-motion";
import content from "../../data/content";

export default function HomeSection() {
  const { name, title, tagline, bio } = content.home;
  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[60vh] gap-8 px-8 py-12 text-center">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <motion.h1
          className="text-5xl font-bold tracking-widest mb-3"
          style={{ color: "#00f5ff", textShadow: "0 0 30px #00f5ff, 0 0 60px #00f5ff44" }}
          animate={{ textShadow: ["0 0 20px #00f5ff44", "0 0 40px #00f5ffaa", "0 0 20px #00f5ff44"] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          {name}
        </motion.h1>
        <p className="text-lg tracking-widest mb-6" style={{ color: "#b400ff" }}>
          {title}
        </p>
        <p className="text-sm italic mb-4" style={{ color: "#00ff88" }}>
          "{tagline}"
        </p>
        <p className="text-sm max-w-md mx-auto leading-relaxed" style={{ color: "#8888bb" }}>
          {bio}
        </p>
      </motion.div>

      <motion.div
        className="flex gap-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        {["Projects", "About", "Contact"].map((label) => (
          <div
            key={label}
            className="px-5 py-2 rounded border text-xs tracking-widest font-bold"
            style={{ borderColor: "#00f5ff44", color: "#00f5ff", backgroundColor: "#0d0d2b" }}
          >
            {label}
          </div>
        ))}
      </motion.div>
    </div>
  );
}
