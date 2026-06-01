import { motion } from "framer-motion";

/**
 * NeonHeading — reusable section heading with neon-sign flicker animation.
 *
 * Mimics a real neon sign turning on: two quick flickers then full brightness.
 * Includes the colored underline bar beneath the heading.
 *
 * Props:
 *   text  (string) — heading text
 *   color (string) — neon accent colour for glow and underline
 */
export default function NeonHeading({ text, color }) {
  return (
    <div style={{ marginBottom: 6 }}>
      <motion.h2
        animate={{
          opacity:    [0, 0.8, 0.1, 0.9, 0.3, 1.0],
          textShadow: [
            "none",
            `0 0 10px ${color}`,
            "none",
            `0 0 15px ${color}`,
            "none",
            `0 0 20px ${color}, 0 0 40px ${color}44`,
          ],
        }}
        transition={{
          duration: 0.8,
          times:    [0, 0.12, 0.19, 0.31, 0.37, 0.62],
          ease:     "easeOut",
        }}
        style={{
          fontSize:   "clamp(24px, 6vw, 32px)",
          fontWeight: 700,
          color:      "#ffffff",
          marginBottom: 6,
          fontFamily: "'Courier New', monospace",
          letterSpacing: "1px",
        }}
      >
        {text}
      </motion.h2>

      {/* Neon underline */}
      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        animate={{ scaleX: 1, opacity: 1 }}
        transition={{ delay: 0.6, duration: 0.4, ease: "easeOut" }}
        style={{
          height: 3,
          background: color,
          borderRadius: 2,
          boxShadow: `0 0 10px ${color}`,
          transformOrigin: "left center",
        }}
      />
    </div>
  );
}
