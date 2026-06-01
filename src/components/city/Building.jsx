import { memo, forwardRef } from "react";
import { motion } from "framer-motion";

function rgba(hex, alpha) {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

const Building = memo(
  forwardRef(function Building(
    { building, onClick, isLocked, visited = false, isCharacterAtDoor = false },
    ref
  ) {
    const { label, color } = building;
    const shadowDim    = `0 0 10px ${rgba(color, 0.4)}, 0 0 30px ${rgba(color, 0.15)}`;
    const shadowBright = `0 0 20px ${rgba(color, 0.7)}, 0 0 50px ${rgba(color, 0.35)}`;

    return (
      <div
        ref={ref}
        style={{
          position: "relative",
          display: "flex", flexDirection: "column", alignItems: "center",
          minWidth: "var(--touch-target)",
          minHeight: "var(--touch-target)",
          userSelect: "none",
        }}
      >
        {/* Visited dot */}
        {visited && (
          <motion.div
            initial={{ scale: 0 }} animate={{ scale: 1 }}
            style={{
              position: "absolute", top: 0, right: -2,
              width: 6, height: 6, borderRadius: "50%",
              background: "#ffffff",
              boxShadow: `0 0 4px #fff, 0 0 8px ${color}`,
              zIndex: 5, pointerEvents: "none",
            }}
          />
        )}

        {/* Building body */}
        <motion.div
          whileTap={!isLocked ? { scale: 0.95 } : {}}
          whileHover={!isLocked ? { scale: 1.04 } : {}}
          animate={{ boxShadow: [shadowDim, shadowBright, shadowDim] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          style={{
            width:  "clamp(var(--building-min), 18vw, var(--building-max))",
            height: "clamp(calc(var(--building-min) * 1.2), 22vw, calc(var(--building-max) * 1.2))",
            background: "linear-gradient(180deg, var(--building-bg) 0%, #111133 100%)",
            border: `1.5px solid ${color}`,
            borderRadius: 4,
            display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "space-between",
            overflow: "hidden", willChange: "box-shadow",
          }}
        >
          {/* Roof accent */}
          <div style={{
            width: "100%", height: "20%", flexShrink: 0,
            background: `linear-gradient(180deg, ${rgba(color, 0.3)} 0%, transparent 100%)`,
            borderBottom: `1px solid ${color}`,
          }} />

          {/* 2×2 windows */}
          <div style={{
            display: "grid", gridTemplateColumns: "1fr 1fr",
            gap: 6, padding: "2px 8px", flex: 1, placeItems: "center",
          }}>
            {[0, 1, 2, 3].map((i) => (
              <motion.div key={i}
                animate={{ opacity: [0.4, 1, 0.4], y: [0, -3, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: i % 2 === 0 ? 0 : 1 }}
                style={{ width: 8, height: 8, borderRadius: 1,
                  background: rgba(color, 0.55), boxShadow: `0 0 4px ${rgba(color, 0.6)}` }}
              />
            ))}
          </div>

          {/* Door */}
          <motion.div
            animate={{
              scaleY:    isCharacterAtDoor ? 1 : 0.3,
              opacity:   isCharacterAtDoor ? 1 : 0.45,
              boxShadow: isCharacterAtDoor
                ? `0 0 12px ${rgba(color, 0.9)}, 0 0 24px ${rgba(color, 0.5)}`
                : "none",
            }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            style={{
              width: "25%", height: "15%", flexShrink: 0,
              background: isCharacterAtDoor ? rgba(color, 0.85) : rgba(color, 0.4),
              border: `1px solid ${color}`,
              borderRadius: "2px 2px 0 0",
              transformOrigin: "bottom center",
            }}
          />
        </motion.div>

        {/* Label — hover scales + brightens */}
        <motion.div
          whileHover={!isLocked ? { scale: 1.1, filter: "brightness(1.6)" } : {}}
          transition={{ duration: 0.15 }}
          style={{
            fontSize: 9, fontFamily: "var(--font-mono)",
            color, textAlign: "center", marginTop: 4,
            letterSpacing: "1px", textTransform: "uppercase",
            textShadow: `0 0 6px ${rgba(color, 0.8)}`,
            maxWidth: "clamp(var(--building-min), 18vw, var(--building-max))",
            lineHeight: 1.25, wordBreak: "break-word",
            pointerEvents: "none",
          }}
        >
          {label}
        </motion.div>

        {/* Transparent tap-target overlay — 4px larger on all sides */}
        <div
          onClick={!isLocked ? onClick : undefined}
          style={{
            position: "absolute", inset: -4,
            background: "transparent", zIndex: 10,
            cursor: isLocked ? "not-allowed" : "pointer",
          }}
        />
      </div>
    );
  })
);

export default Building;
