import { useState } from "react";
import { motion } from "framer-motion";

/**
 * AudioToggle — visual-only ambient sound button.
 * No audio is implemented — this is a UI placeholder for Stage 10.
 *
 * Position: fixed, bottom-right, z-index 300
 */
export default function AudioToggle() {
  const [muted, setMuted] = useState(true);

  return (
    <motion.button
      onClick={() => setMuted((m) => !m)}
      title="Ambient sounds (coming soon)"
      whileHover={{ scale: 1.1, borderColor: "rgba(0,245,255,0.7)" }}
      whileTap={{ scale: 0.95 }}
      style={{
        position: "fixed",
        bottom: 20,
        right: 16,
        zIndex: 300,
        width: 36,
        height: 36,
        borderRadius: "50%",
        background: "rgba(0,245,255,0.1)",
        border: "1px solid rgba(0,245,255,0.3)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        fontSize: 16,
        backdropFilter: "blur(4px)",
        transition: "border-color 0.2s",
      }}
    >
      {muted ? "🔇" : "🔊"}
    </motion.button>
  );
}
