import { motion } from "framer-motion";
import content from "../../data/content";

export default function ServicesSection() {
  return (
    <div className="max-w-3xl mx-auto px-8 py-12 flex flex-col gap-8">
      <motion.h2
        className="text-3xl font-bold tracking-widest"
        style={{ color: "#00f5ff", textShadow: "0 0 20px #00f5ff88" }}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
      >
        // SERVICES
      </motion.h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {content.services.map((service, i) => (
          <motion.div
            key={service.title}
            className="p-5 rounded-lg border flex flex-col gap-2"
            style={{
              backgroundColor: "#0d0d2b",
              borderColor: "#00f5ff22",
              boxShadow: "0 0 8px #00f5ff11",
            }}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            whileHover={{ borderColor: "#00f5ff88", boxShadow: "0 0 16px #00f5ff44" }}
          >
            <h3 className="text-sm font-bold tracking-wide" style={{ color: "#00f5ff" }}>
              {service.title}
            </h3>
            <p className="text-xs leading-relaxed" style={{ color: "#8888bb" }}>
              {service.description}
            </p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
