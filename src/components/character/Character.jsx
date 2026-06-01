import { memo } from "react";
import { motion } from "framer-motion";
import { useCityContext } from "../../context/CityContext";

function DirectionArrow({ direction }) {
  const size = 6;
  const c = "var(--neon-cyan)";
  const base = { position: "absolute", width: 0, height: 0 };
  const styles = {
    up:    { ...base, top: -(size+2), left:"50%", transform:"translateX(-50%)", borderLeft:`${size/2}px solid transparent`, borderRight:`${size/2}px solid transparent`, borderBottom:`${size}px solid ${c}` },
    down:  { ...base, bottom:-(size+2), left:"50%", transform:"translateX(-50%)", borderLeft:`${size/2}px solid transparent`, borderRight:`${size/2}px solid transparent`, borderTop:`${size}px solid ${c}` },
    left:  { ...base, left:-(size+2), top:"50%", transform:"translateY(-50%)", borderTop:`${size/2}px solid transparent`, borderBottom:`${size/2}px solid transparent`, borderRight:`${size}px solid ${c}` },
    right: { ...base, right:-(size+2), top:"50%", transform:"translateY(-50%)", borderTop:`${size/2}px solid transparent`, borderBottom:`${size/2}px solid transparent`, borderLeft:`${size}px solid ${c}` },
  };
  return <div style={styles[direction] || styles.down} />;
}

/**
 * Character — top-down flat cartoon character.
 * Reads all state from CityContext.
 *
 * Stage 8 changes:
 *   - React.memo to prevent re-renders from unrelated state changes
 *   - willChange: "transform" on positioning wrapper (GPU layer)
 *   - pointer-events: none so taps reach buildings beneath
 *   - CSS custom property sizes via .char-container class
 */
const Character = memo(function Character() {
  const {
    characterPosition,
    characterState,
    facingDirection,
    moveDuration,
  } = useCityContext();

  const isWalking  = characterState === "walking";
  const isEntering = characterState === "entering";
  const isExiting  = characterState === "exiting";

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
    <motion.div
      style={{
        position: "fixed",
        zIndex: 100,
        translateX: "-50%",
        translateY: "-50%",
        /* Never intercept taps meant for buildings */
        pointerEvents: "none",
        /* GPU compositor layer — no repaints during movement */
        willChange: "transform",
      }}
      animate={{
        left: `${characterPosition.x}%`,
        top:  `${characterPosition.y}%`,
      }}
      transition={{
        type: "tween",
        ease: "easeInOut",
        duration: moveDuration ?? 0.8,
      }}
    >
      {/* char-container applies --char-size-* via CSS class (responsive) */}
      <div
        className="char-container"
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* Shadow ellipse */}
        <motion.div
          animate={isWalking
            ? { scaleX: 1.15, opacity: 0.6 }
            : { scaleX: 1,    opacity: 0.45 }}
          transition={{ duration: 0.3 }}
          style={{
            position: "absolute",
            bottom: -4,
            left: "50%",
            translateX: "-50%",
            width: "90%",
            height: 12,
            borderRadius: "50%",
            background: "radial-gradient(ellipse at center, rgba(0,245,255,0.35) 0%, transparent 70%)",
            animation: "float 3s ease-in-out infinite",
          }}
        />

        {/* Body circle */}
        <motion.div
          animate={bodyAnimate}
          initial={bodyInitial}
          transition={bodyTransition}
          style={{
            position: "relative",
            width: "75%",     /* scales with .char-container */
            height: "75%",
            borderRadius: "50%",
            backgroundColor: "#ffffff",
            border: "2px solid var(--neon-cyan)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 0 10px rgba(0,245,255,0.55), 0 0 20px rgba(0,245,255,0.2)",
            animation: isWalking ? "none" : "float 3s ease-in-out infinite",
          }}
        >
          {/* Outfit accent */}
          <div style={{
            width: "65%", height: "65%",
            borderRadius: "50%",
            backgroundColor: "rgba(0,245,255,0.2)",
          }} />

          {/* Head */}
          <div style={{
            position: "absolute",
            top: "8%", left: "50%",
            transform: "translateX(-50%)",
            width: "45%", height: "45%",
            borderRadius: "50%",
            backgroundColor: "#ffe4b5",
            border: "1.5px solid var(--neon-cyan)",
          }} />

          <DirectionArrow direction={facingDirection ?? "down"} />
        </motion.div>
      </div>
    </motion.div>
  );
});

export default Character;
