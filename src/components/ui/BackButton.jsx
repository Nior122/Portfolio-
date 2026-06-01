import { motion } from "framer-motion";
import { useCityContext } from "../../context/CityContext";
import useCity from "../../hooks/useCity";

/**
 * BackButton — exits the current section and walks the character
 * back to the city plaza.
 *
 * Disabled (opacity + pointer-events) while isTransitioning is true
 * to prevent double-taps during the character animation.
 */
export default function BackButton() {
  const { isTransitioning } = useCityContext();
  const { handleBackToCity } = useCity();

  return (
    <motion.button
      onClick={!isTransitioning ? handleBackToCity : undefined}
      whileHover={!isTransitioning ? { borderColor: "#00f5ff", scale: 1.03 } : {}}
      whileTap={!isTransitioning ? { scale: 0.97 } : {}}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        background: "transparent",
        border: "1px solid rgba(0,245,255,0.3)",
        borderRadius: 4,
        padding: "8px 12px",
        color: "#00f5ff",
        fontSize: 12,
        fontFamily: "'Courier New', monospace",
        letterSpacing: "1px",
        textTransform: "uppercase",
        cursor: isTransitioning ? "not-allowed" : "pointer",
        opacity: isTransitioning ? 0.5 : 1,
        transition: "opacity 0.2s",
        whiteSpace: "nowrap",
      }}
    >
      <span>←</span>
      <span>BACK TO CITY</span>
    </motion.button>
  );
}
