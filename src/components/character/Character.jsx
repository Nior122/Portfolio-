import { motion } from "framer-motion";
import { useCityContext } from "../../context/CityContext";

/**
 * DirectionArrow — CSS-border triangle pointing in `direction`.
 * Sits at the edge of the body circle to show which way the character faces.
 */
function DirectionArrow({ direction }) {
  const size = 6;
  const c = "#00f5ff";

  const base = { position: "absolute", width: 0, height: 0 };

  const styles = {
    up: {
      ...base,
      top: -(size + 2),
      left: "50%",
      transform: "translateX(-50%)",
      borderLeft: `${size / 2}px solid transparent`,
      borderRight: `${size / 2}px solid transparent`,
      borderBottom: `${size}px solid ${c}`,
    },
    down: {
      ...base,
      bottom: -(size + 2),
      left: "50%",
      transform: "translateX(-50%)",
      borderLeft: `${size / 2}px solid transparent`,
      borderRight: `${size / 2}px solid transparent`,
      borderTop: `${size}px solid ${c}`,
    },
    left: {
      ...base,
      left: -(size + 2),
      top: "50%",
      transform: "translateY(-50%)",
      borderTop: `${size / 2}px solid transparent`,
      borderBottom: `${size / 2}px solid transparent`,
      borderRight: `${size}px solid ${c}`,
    },
    right: {
      ...base,
      right: -(size + 2),
      top: "50%",
      transform: "translateY(-50%)",
      borderTop: `${size / 2}px solid transparent`,
      borderBottom: `${size / 2}px solid transparent`,
      borderLeft: `${size}px solid ${c}`,
    },
  };

  return <div style={styles[direction] || styles.down} />;
}

/**
 * Character.jsx
 * Top-down flat cartoon character built entirely from divs.
 * Reads all state from CityContext — no props needed.
 *
 * Position is fixed so it always floats above the city grid.
 * Framer Motion animates the left/top values whenever characterPosition changes.
 */
export default function Character() {
  const {
    characterPosition,
    characterState,
    facingDirection,
    moveDuration,
  } = useCityContext();

  const isWalking = characterState === "walking";
  const isEntering = characterState === "entering";
  const isExiting = characterState === "exiting";

  /* ── Body animation variants ────────────────────────────────── */
  const bodyAnimate = isEntering
    ? { scale: 0, opacity: 0 }
    : isExiting
    ? { scale: 1, opacity: 1 }
    : isWalking
    ? { rotate: [-8, 8] }
    : { scale: 1, opacity: 1, rotate: 0 };

  const bodyInitial = isExiting ? { scale: 0, opacity: 0 } : undefined;

  const bodyTransition = isWalking
    ? { duration: 0.3, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }
    : isEntering
    ? { duration: 0.5, ease: "easeIn" }
    : isExiting
    ? { duration: 0.4, ease: "easeOut" }
    : { duration: 0.2 };

  return (
    /* ── Outer positioning wrapper (fixed, animated) ───────────── */
    <motion.div
      style={{
        position: "fixed",
        zIndex: 100,
        /* Offset so the character is centered on its coords */
        translateX: "-50%",
        translateY: "-50%",
        pointerEvents: "none",
      }}
      animate={{
        left: `${characterPosition.x}%`,
        top: `${characterPosition.y}%`,
      }}
      transition={{
        type: "tween",
        ease: "easeInOut",
        duration: moveDuration ?? 0.8,
      }}
    >
      {/* ── 40 × 40 character container ────────────────────────── */}
      <div
        style={{
          position: "relative",
          width: 40,
          height: 40,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* Shadow ellipse */}
        <motion.div
          animate={
            isWalking
              ? { scaleX: 1.15, opacity: 0.6 }
              : { scaleX: 1, opacity: 0.45 }
          }
          transition={{ duration: 0.3 }}
          style={{
            position: "absolute",
            bottom: -4,
            left: "50%",
            translateX: "-50%",
            width: 36,
            height: 12,
            borderRadius: "50%",
            background:
              "radial-gradient(ellipse at center, rgba(0,245,255,0.35) 0%, transparent 70%)",
            /* Subtle float matching the body */
            animation: "float 3s ease-in-out infinite",
          }}
        />

        {/* ── Body circle ──────────────────────────────────────── */}
        <motion.div
          animate={bodyAnimate}
          initial={bodyInitial}
          transition={bodyTransition}
          style={{
            position: "relative",
            width: 30,
            height: 30,
            borderRadius: "50%",
            backgroundColor: "#ffffff",
            border: "2px solid #00f5ff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 0 10px rgba(0,245,255,0.55), 0 0 20px rgba(0,245,255,0.2)",
            /* CSS float animation when idle/walking */
            animation: isWalking ? "none" : "float 3s ease-in-out infinite",
          }}
        >
          {/* Outfit accent */}
          <div
            style={{
              width: 20,
              height: 20,
              borderRadius: "50%",
              backgroundColor: "rgba(0,245,255,0.2)",
              pointerEvents: "none",
            }}
          />

          {/* Head — top-down view, sits near top of body */}
          <div
            style={{
              position: "absolute",
              top: 2,
              left: "50%",
              translateX: "-50%",
              width: 14,
              height: 14,
              borderRadius: "50%",
              backgroundColor: "#ffe4b5",
              border: "1.5px solid #00f5ff",
              transform: "translateX(-50%)",
            }}
          />

          {/* Direction indicator triangle */}
          <DirectionArrow direction={facingDirection ?? "down"} />
        </motion.div>
      </div>
    </motion.div>
  );
}
