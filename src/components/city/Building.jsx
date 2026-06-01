import { forwardRef } from "react";
import { motion } from "framer-motion";

/**
 * rgba helper — converts a hex colour + alpha to rgba() string.
 */
function rgba(hex, alpha) {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

/**
 * Building — a single interactive city building.
 *
 * Props:
 *   building  — data object from buildings.js
 *   onClick   — called when tapped (unless isLocked)
 *   isLocked  — disables clicks while character is moving
 *
 * Wrapped in forwardRef so CityMap can attach a DOM ref for
 * getBoundingClientRect() door-position calculations.
 */
const Building = forwardRef(function Building({ building, onClick, isLocked }, ref) {
  const { label, color } = building;

  const shadowDim = [
    `0 0 10px ${rgba(color, 0.4)}`,
    `0 0 30px ${rgba(color, 0.15)}`,
  ].join(", ");

  const shadowBright = [
    `0 0 20px ${rgba(color, 0.7)}`,
    `0 0 50px ${rgba(color, 0.35)}`,
  ].join(", ");

  return (
    /* Outermost wrapper — ref attached here for getBoundingClientRect */
    <div
      ref={ref}
      onClick={!isLocked ? onClick : undefined}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        cursor: isLocked ? "not-allowed" : "pointer",
        opacity: isLocked ? 0.65 : 1,
        WebkitTapHighlightColor: "transparent",
        userSelect: "none",
      }}
    >
      {/* Building body */}
      <motion.div
        whileTap={!isLocked ? { scale: 0.95 } : {}}
        whileHover={!isLocked ? { scale: 1.04 } : {}}
        animate={{ boxShadow: [shadowDim, shadowBright, shadowDim] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        style={{
          width: "clamp(70px, 18vw, 110px)",
          height: "clamp(85px, 22vw, 130px)",
          background: "linear-gradient(180deg, #0d0d2b 0%, #111133 100%)",
          border: `1.5px solid ${color}`,
          borderRadius: 4,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          overflow: "hidden",
          willChange: "box-shadow",
        }}
      >
        {/* Roof accent */}
        <div
          style={{
            width: "100%",
            height: "20%",
            flexShrink: 0,
            background: `linear-gradient(180deg, ${rgba(color, 0.3)} 0%, transparent 100%)`,
            borderBottom: `1px solid ${color}`,
          }}
        />

        {/* 2 × 2 window grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 6,
            padding: "2px 8px",
            flex: 1,
            placeItems: "center",
          }}
        >
          {[0, 1, 2, 3].map((i) => (
            <motion.div
              key={i}
              animate={{ opacity: [0.4, 1, 0.4], y: [0, -3, 0] }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut",
                delay: i % 2 === 0 ? 0 : 1,
              }}
              style={{
                width: 8,
                height: 8,
                borderRadius: 1,
                background: rgba(color, 0.55),
                boxShadow: `0 0 4px ${rgba(color, 0.6)}`,
              }}
            />
          ))}
        </div>

        {/* Door */}
        <div
          style={{
            width: "25%",
            height: "15%",
            flexShrink: 0,
            background: rgba(color, 0.4),
            border: `1px solid ${color}`,
            borderRadius: "2px 2px 0 0",
          }}
        />
      </motion.div>

      {/* Label below building */}
      <div
        style={{
          fontSize: 9,
          fontFamily: "'Courier New', monospace",
          color: color,
          textAlign: "center",
          marginTop: 4,
          letterSpacing: "1px",
          textTransform: "uppercase",
          textShadow: `0 0 6px ${rgba(color, 0.8)}`,
          maxWidth: "clamp(70px, 18vw, 110px)",
          lineHeight: 1.25,
          wordBreak: "break-word",
        }}
      >
        {label}
      </div>
    </div>
  );
});

export default Building;
