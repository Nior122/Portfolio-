import { useState, useEffect, useRef, memo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useCityContext } from "../../context/CityContext";
import buildings from "../../data/buildings";
import CityGrid from "./CityGrid";
import Particles from "./Particles";
import Building from "./Building";
import Character from "../character/Character";
import AudioToggle from "../ui/AudioToggle";
import useCity from "../../hooks/useCity";

function rgba(hex, alpha) {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

export default function CityMap() {
  const { activeSection, isTransitioning, characterPosition } = useCityContext();
  const {
    buildingRefs,
    visitedBuildings,
    getTargetPosition,
    handleBuildingTap,
  } = useCity();

  const [pathLine, setPathLine] = useState(null);
  const [showLandscapeHint, setShowLandscapeHint] = useState(false);
  const resizeTimer = useRef(null);

  /* ── Resize + orientation ───────────────────────────────────── */
  useEffect(() => {
    const handleResize = () => {
      clearTimeout(resizeTimer.current);
      resizeTimer.current = setTimeout(() => setPathLine((p) => p), 150);
    };
    const handleOrientation = () => {
      handleResize();
      if (window.innerWidth > window.innerHeight) {
        setShowLandscapeHint(true);
        setTimeout(() => setShowLandscapeHint(false), 3000);
      }
    };
    window.addEventListener("resize",            handleResize,    { passive: true });
    window.addEventListener("orientationchange", handleOrientation, { passive: true });
    return () => {
      window.removeEventListener("resize",            handleResize);
      window.removeEventListener("orientationchange", handleOrientation);
      clearTimeout(resizeTimer.current);
    };
  }, []);

  /* ── Grid data ──────────────────────────────────────────────── */
  const buildingMap = {};
  buildings.forEach((b) => { buildingMap[`${b.gridPosition.col}-${b.gridPosition.row}`] = b; });

  const cells = [];
  for (let row = 1; row <= 3; row++)
    for (let col = 1; col <= 3; col++)
      cells.push({ key: `${col}-${row}`, isPlaza: col === 2 && row === 2,
        building: buildingMap[`${col}-${row}`] ?? null });

  const isCharacterAtDoor = (id) => {
    if (!buildingRefs.current[id]) return false;
    const t = getTargetPosition(id);
    return Math.abs(characterPosition.x - t.x) < 5 && Math.abs(characterPosition.y - t.y) < 5;
  };

  const onBuildingTap = (building) => {
    if (isTransitioning) return;
    const fx = (characterPosition.x / 100) * window.innerWidth;
    const fy = (characterPosition.y / 100) * window.innerHeight;
    const t  = getTargetPosition(building.id);
    setPathLine({ x1: fx, y1: fy, x2: (t.x/100)*window.innerWidth, y2: (t.y/100)*window.innerHeight });
    setTimeout(() => setPathLine(null), 1000);
    handleBuildingTap(building.id);
  };

  const cityLocked = !!activeSection || isTransitioning;

  return (
    <div
      style={{
        position: "relative",
        width: "100vw",
        height: "calc(var(--vh, 1vh) * 100)",
        overflow: "hidden",
        pointerEvents: cityLocked ? "none" : "auto",
        touchAction: "none",
        cursor: "crosshair",
      }}
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* ── Atmosphere layers ─────────────────────────────────── */}
      <CityGrid />
      <Particles />

      {/* ── City header ───────────────────────────────────────── */}
      <div style={{
        position: "absolute", top: 10, left: 0, right: 0,
        zIndex: 30, textAlign: "center", pointerEvents: "none",
      }}>
        <motion.p
          style={{ fontSize: 9, letterSpacing: "0.4em", fontFamily: "var(--font-mono)",
            color: "rgba(0,245,255,0.35)", textTransform: "uppercase" }}
          animate={{ opacity: [0.3, 0.75, 0.3] }}
          transition={{ duration: 3, repeat: Infinity }}
        >
          JOSEPH.EXE // CYBER CITY v1.0
        </motion.p>
      </div>

      {/* ── CITY ONLINE badge (top-right) ─────────────────────── */}
      <div style={{
        position: "fixed", top: 12, right: 12, zIndex: 50,
        background: "rgba(0,255,136,0.1)",
        border: "1px solid rgba(0,255,136,0.3)",
        borderRadius: 3, padding: "4px 8px",
        display: "flex", alignItems: "center", gap: 5,
        pointerEvents: "none",
      }}>
        <motion.span
          animate={{ scale: [1, 1.5, 1], opacity: [1, 0, 1] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          style={{ color: "var(--neon-green)", fontSize: 7, lineHeight: 1 }}
        >●</motion.span>
        <span style={{ fontSize: 9, color: "var(--neon-green)",
          fontFamily: "var(--font-mono)", letterSpacing: 1 }}>
          CITY ONLINE
        </span>
      </div>

      {/* ── SVG path line ─────────────────────────────────────── */}
      <AnimatePresence>
        {pathLine && (
          <svg key="path-line" style={{
            position: "absolute", inset: 0, width: "100%", height: "100%",
            pointerEvents: "none", zIndex: 20, overflow: "visible",
          }}>
            <motion.line
              x1={pathLine.x1} y1={pathLine.y1} x2={pathLine.x2} y2={pathLine.y2}
              stroke="var(--neon-cyan)" strokeWidth={1} strokeDasharray="4 4"
              initial={{ opacity: 0.6 }} animate={{ opacity: 0 }}
              transition={{ duration: 1, ease: "easeOut" }}
              onAnimationComplete={() => setPathLine(null)}
            />
          </svg>
        )}
      </AnimatePresence>

      {/* ── 3×3 Building grid ─────────────────────────────────── */}
      <div style={{
        position: "absolute", inset: 0,
        display: "grid",
        gridTemplateColumns: "1fr 1fr 1fr",
        gridTemplateRows: "1fr 1fr 1fr",
        padding: "10% 4% 5%",
        zIndex: 10,
        opacity: isTransitioning ? 0.7 : 1,
        transition: "opacity 0.3s",
      }}>
        {cells.map(({ key, isPlaza, building }) => (
          <div key={key} style={{
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            {isPlaza ? (
              <motion.div
                id="character-plaza"
                animate={{ boxShadow: [
                  "0 0 10px rgba(0,245,255,0.3)",
                  "0 0 24px rgba(0,245,255,0.65)",
                  "0 0 10px rgba(0,245,255,0.3)",
                ]}}
                transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                style={{
                  width: 40, height: 40, borderRadius: "50%",
                  background: "radial-gradient(circle, rgba(0,245,255,0.25) 0%, transparent 70%)",
                  border: "1px solid rgba(0,245,255,0.45)",
                }}
              />
            ) : building ? (
              /* Wrapper with light pool */
              <div style={{ position: "relative", display: "flex",
                flexDirection: "column", alignItems: "center" }}>
                {/* Ambient light pool beneath building */}
                <div style={{
                  position: "absolute",
                  bottom: -8,
                  left: "50%",
                  transform: "translateX(-50%)",
                  width: 70, height: 30,
                  background: `radial-gradient(ellipse, ${rgba(building.color, 0.3)} 0%, transparent 70%)`,
                  opacity: 0.35,
                  pointerEvents: "none",
                  animation: "float 4s ease-in-out infinite",
                  zIndex: -1,
                }} />
                <Building
                  building={building}
                  isLocked={isTransitioning}
                  visited={visitedBuildings.current.has(building.id)}
                  isCharacterAtDoor={isCharacterAtDoor(building.id)}
                  ref={(el) => { buildingRefs.current[building.id] = el; }}
                  onClick={() => onBuildingTap(building)}
                />
              </div>
            ) : null}
          </div>
        ))}
      </div>

      <Character />

      {/* ── Audio toggle ──────────────────────────────────────── */}
      <AudioToggle />

      {/* ── Landscape hint ────────────────────────────────────── */}
      <AnimatePresence>
        {showLandscapeHint && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            style={{
              position: "fixed", inset: 0, zIndex: 500,
              background: "rgba(10,10,26,0.92)",
              display: "flex", flexDirection: "column",
              alignItems: "center", justifyContent: "center",
              gap: 12, pointerEvents: "none",
            }}
          >
            <span style={{ fontSize: 32 }}>📱</span>
            <p style={{ fontSize: 12, color: "#fff", fontFamily: "var(--font-mono)",
              letterSpacing: 2, textAlign: "center", lineHeight: 1.6 }}>
              BEST VIEWED IN<br />PORTRAIT MODE
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
