import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useCityContext } from "../../context/CityContext";
import buildings from "../../data/buildings";
import CityGrid from "./CityGrid";
import Building from "./Building";
import Character from "../character/Character";
import useCity from "../../hooks/useCity";

/**
 * CityMap — master city view.
 *
 * Stage 5 change: SectionOverlay and HintText are now rendered in App.jsx
 * (above this component in the tree) so the overlay sits at a higher z-index
 * and animates correctly with AnimatePresence. This component only handles
 * the city itself — grid, buildings, character, and the SVG path line.
 */
export default function CityMap() {
  const { isTransitioning, characterPosition } = useCityContext();
  const { buildingRefs, getTargetPosition, handleBuildingTap } = useCity();

  /** SVG path line: { x1, y1, x2, y2 } in viewport px, or null */
  const [pathLine, setPathLine] = useState(null);

  /* Quick lookup: "col-row" → building */
  const buildingMap = {};
  buildings.forEach((b) => {
    buildingMap[`${b.gridPosition.col}-${b.gridPosition.row}`] = b;
  });

  /* 9 cells, row-major */
  const cells = [];
  for (let row = 1; row <= 3; row++) {
    for (let col = 1; col <= 3; col++) {
      cells.push({
        key: `${col}-${row}`,
        isPlaza: col === 2 && row === 2,
        building: buildingMap[`${col}-${row}`] ?? null,
      });
    }
  }

  const onBuildingTap = (building) => {
    if (isTransitioning) return;

    /* Capture positions in pixels before movement starts */
    const fromX = (characterPosition.x / 100) * window.innerWidth;
    const fromY = (characterPosition.y / 100) * window.innerHeight;
    const target = getTargetPosition(building.id);
    const toX = (target.x / 100) * window.innerWidth;
    const toY = (target.y / 100) * window.innerHeight;

    /* Show path line, auto-clear after 1 s */
    setPathLine({ x1: fromX, y1: fromY, x2: toX, y2: toY });
    setTimeout(() => setPathLine(null), 1000);

    handleBuildingTap(building.id);
  };

  return (
    <div
      style={{
        position: "relative",
        width: "100vw",
        height: "100dvh",
        overflow: "hidden",
      }}
    >
      {/* ── Background atmosphere ───────────────────────────────── */}
      <CityGrid />

      {/* ── City header ─────────────────────────────────────────── */}
      <div
        style={{
          position: "absolute",
          top: 10,
          left: 0,
          right: 0,
          zIndex: 30,
          textAlign: "center",
          pointerEvents: "none",
        }}
      >
        <motion.p
          style={{
            fontSize: 9,
            letterSpacing: "0.4em",
            fontFamily: "'Courier New', monospace",
            color: "rgba(0,245,255,0.35)",
            textTransform: "uppercase",
          }}
          animate={{ opacity: [0.3, 0.75, 0.3] }}
          transition={{ duration: 3, repeat: Infinity }}
        >
          JOSEPH.EXE // CYBER CITY v1.0
        </motion.p>
      </div>

      {/* ── SVG path line (dotted neon, fades after 1 s) ─────────── */}
      <AnimatePresence>
        {pathLine && (
          <svg
            key="path-line"
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              pointerEvents: "none",
              zIndex: 20,
              overflow: "visible",
            }}
          >
            <motion.line
              x1={pathLine.x1}
              y1={pathLine.y1}
              x2={pathLine.x2}
              y2={pathLine.y2}
              stroke="#00f5ff"
              strokeWidth={1}
              strokeDasharray="4 4"
              initial={{ opacity: 0.6 }}
              animate={{ opacity: 0 }}
              transition={{ duration: 1, ease: "easeOut" }}
              onAnimationComplete={() => setPathLine(null)}
            />
          </svg>
        )}
      </AnimatePresence>

      {/* ── 3×3 Building grid ────────────────────────────────────── */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          gridTemplateRows: "1fr 1fr 1fr",
          padding: "10% 4% 5%",
          zIndex: 10,
        }}
      >
        {cells.map(({ key, isPlaza, building }) => (
          <div
            key={key}
            style={{ display: "flex", alignItems: "center", justifyContent: "center" }}
          >
            {isPlaza ? (
              <motion.div
                id="character-plaza"
                animate={{
                  boxShadow: [
                    "0 0 10px rgba(0,245,255,0.3)",
                    "0 0 24px rgba(0,245,255,0.65)",
                    "0 0 10px rgba(0,245,255,0.3)",
                  ],
                }}
                transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: "50%",
                  background: "radial-gradient(circle, rgba(0,245,255,0.25) 0%, transparent 70%)",
                  border: "1px solid rgba(0,245,255,0.45)",
                }}
              />
            ) : building ? (
              <Building
                building={building}
                isLocked={isTransitioning}
                ref={(el) => { buildingRefs.current[building.id] = el; }}
                onClick={() => onBuildingTap(building)}
              />
            ) : null}
          </div>
        ))}
      </div>

      {/* ── Character ───────────────────────────────────────────── */}
      <Character />
    </div>
  );
}
