import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * LoadingScreen — cinematic 4-phase intro.
 *
 * Phase 1  0 – 800 ms   : black screen
 * Phase 2  800 – 2500 ms: text lines fade in one by one
 * Phase 3  2500 – 3500ms: progress bar + counter
 * Phase 4  3500 – 4400ms: "CITY ONLINE" flash → fade out → unmount
 *
 * Uses its own AnimatePresence so the overlay is fully removed
 * from the DOM after the exit animation completes.
 */
export default function LoadingScreen() {
  const [showing,       setShowing]       = useState(true);
  const [showLines,     setShowLines]     = useState(false);
  const [showProgress,  setShowProgress]  = useState(false);
  const [progress,      setProgress]      = useState(0);
  const [showOnline,    setShowOnline]     = useState(false);
  const [fadingOut,     setFadingOut]     = useState(false);

  const intervalRef = useRef(null);

  useEffect(() => {
    const t1 = setTimeout(() => setShowLines(true),    800);
    const t2 = setTimeout(() => {
      setShowProgress(true);
      let n = 0;
      intervalRef.current = setInterval(() => {
        n += 1;
        setProgress(n);
        if (n >= 100) clearInterval(intervalRef.current);
      }, 10);
    }, 2500);
    const t3 = setTimeout(() => setShowOnline(true),   3500);
    const t4 = setTimeout(() => setFadingOut(true),    3800);
    const t5 = setTimeout(() => setShowing(false),     4400);

    return () => {
      [t1, t2, t3, t4, t5].forEach(clearTimeout);
      clearInterval(intervalRef.current);
    };
  }, []);

  const lines = [
    "INITIALIZING CITY OS...",
    "LOADING PORTFOLIO DATA...",
    "PREPARING YOUR EXPERIENCE...",
  ];

  const textContainer = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.4, delayChildren: 0 } },
  };
  const textLine = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: 0.3 } },
  };

  return (
    <AnimatePresence>
      {showing && (
        <motion.div
          key="loading"
          initial={{ opacity: 1 }}
          animate={{ opacity: fadingOut ? 0 : 1 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          style={{
            position: "fixed", inset: 0, zIndex: 9999,
            background: "#0a0a1a",
            display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center",
            pointerEvents: fadingOut ? "none" : "auto",
          }}
        >
          {/* ── Text lines ───────────────────────────────────── */}
          {showLines && (
            <motion.div
              variants={textContainer}
              initial="hidden"
              animate="visible"
              style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "center" }}
            >
              {lines.map((line, i) => (
                <motion.p key={i} variants={textLine} style={{
                  fontSize: 11, color: "#00f5ff",
                  fontFamily: "'Courier New', monospace",
                  letterSpacing: 2, textAlign: "center",
                }}>
                  {line}
                </motion.p>
              ))}
            </motion.div>
          )}

          {/* ── Progress bar ─────────────────────────────────── */}
          {showProgress && (
            <div style={{ marginTop: 32, width: "80%", maxWidth: 280 }}>
              <div style={{
                height: 2, background: "rgba(0,245,255,0.1)",
                borderRadius: 1, overflow: "hidden",
              }}>
                <motion.div
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 1, ease: "easeInOut" }}
                  style={{
                    height: "100%",
                    background: "linear-gradient(90deg, #00f5ff, #b400ff)",
                    borderRadius: 1,
                  }}
                />
              </div>
              <p style={{
                marginTop: 8, textAlign: "center",
                fontSize: 10, color: "#00f5ff",
                fontFamily: "'Courier New', monospace",
              }}>
                {progress}%
              </p>
            </div>
          )}

          {/* ── CITY ONLINE flash ────────────────────────────── */}
          <AnimatePresence>
            {showOnline && !fadingOut && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 1, 1, 0] }}
                transition={{ duration: 0.6, times: [0, 0.1, 0.8, 1] }}
                style={{
                  marginTop: 28,
                  fontSize: 24, fontWeight: 700,
                  color: "#00f5ff",
                  fontFamily: "'Courier New', monospace",
                  letterSpacing: 4,
                  textShadow: "0 0 20px #00f5ff, 0 0 40px #00f5ff",
                }}
              >
                CITY ONLINE
              </motion.p>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
