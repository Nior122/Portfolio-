import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * HintText — first-load prompt. Auto-dismisses after 4 seconds.
 * Uses a neon flicker CSS animation and AnimatePresence for the
 * fade-out exit.
 */
export default function HintText() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 4000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10, transition: { duration: 0.6 } }}
          transition={{ duration: 0.5, delay: 1.5 }}
          style={{
            position: "fixed",
            bottom: 20,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 50,
            pointerEvents: "none",
            whiteSpace: "nowrap",
          }}
        >
          <span
            style={{
              fontSize: 10,
              fontFamily: "'Courier New', monospace",
              color: "#00f5ff",
              letterSpacing: "2px",
              textTransform: "uppercase",
              textShadow: "0 0 8px rgba(0,245,255,0.6)",
              animation: "flicker 1.5s ease-in-out infinite",
            }}
          >
            TAP ANY BUILDING TO EXPLORE
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
