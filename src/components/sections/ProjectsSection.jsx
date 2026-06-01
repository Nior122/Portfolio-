import { motion } from "framer-motion";
import content from "../../data/content";

export default function ProjectsSection() {
  return (
    <div className="max-w-3xl mx-auto px-8 py-12 flex flex-col gap-8">
      <motion.h2
        className="text-3xl font-bold tracking-widest"
        style={{ color: "#b400ff", textShadow: "0 0 20px #b400ff88" }}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
      >
        // PROJECTS
      </motion.h2>
      <div className="flex flex-col gap-4">
        {content.projects.map((project, i) => (
          <motion.div
            key={project.id}
            className="p-5 rounded-lg border"
            style={{
              backgroundColor: "#0d0d2b",
              borderColor: "#b400ff33",
              boxShadow: "0 0 10px #b400ff22",
            }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            whileHover={{ borderColor: "#b400ff88", boxShadow: "0 0 20px #b400ff44" }}
          >
            <h3 className="text-base font-bold mb-2" style={{ color: "#b400ff" }}>
              {project.title}
            </h3>
            <p className="text-sm mb-3" style={{ color: "#8888bb" }}>
              {project.description}
            </p>
            <div className="flex flex-wrap gap-2">
              {project.tech.map((t) => (
                <span
                  key={t}
                  className="px-2 py-0.5 rounded text-xs"
                  style={{ backgroundColor: "#b400ff22", color: "#b400ff" }}
                >
                  {t}
                </span>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
