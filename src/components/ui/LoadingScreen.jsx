import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";

export default function LoadingScreen() {
  const [visible, setVisible] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(interval);
          setTimeout(() => setVisible(false), 400);
          return 100;
        }
        return p + 4;
      });
    }, 50);
    return () => clearInterval(interval);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="absolute inset-0 z-[100] flex flex-col items-center justify-center gap-6"
          style={{ backgroundColor: "#0a0a1a" }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Logo */}
          <motion.div
            className="text-center"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            <div
              className="text-4xl font-bold tracking-[0.3em] mb-2"
              style={{
                color: "#00f5ff",
                textShadow: "0 0 20px #00f5ff, 0 0 40px #00f5ff44",
              }}
            >
              JOSEPH.EXE
            </div>
            <div className="text-xs tracking-[0.5em]" style={{ color: "#00f5ff55" }}>
              INITIALISING CYBER CITY...
            </div>
          </motion.div>

          {/* Progress bar */}
          <div
            className="w-64 h-1 rounded-full overflow-hidden"
            style={{ backgroundColor: "#1a1a4e" }}
          >
            <motion.div
              className="h-full rounded-full"
              style={{
                width: `${progress}%`,
                background: "linear-gradient(90deg, #00f5ff, #b400ff)",
                boxShadow: "0 0 10px #00f5ff",
              }}
              transition={{ duration: 0.05 }}
            />
          </div>

          <div className="text-xs" style={{ color: "#00f5ff44" }}>
            {progress}%
          </div>

          {/* Boot messages */}
          <div className="flex flex-col items-start gap-1 w-64">
            {["Loading city assets...", "Booting character AI...", "Rendering neon grid...", "Welcome, traveller."].map(
              (msg, i) => (
                <motion.div
                  key={msg}
                  className="text-xs"
                  style={{ color: "#00f5ff55" }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: progress > i * 25 ? 1 : 0 }}
                  transition={{ duration: 0.3 }}
                >
                  {">"} {msg}
                </motion.div>
              )
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
