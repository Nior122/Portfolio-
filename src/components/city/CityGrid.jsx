import Street from "./Street";

/**
 * CityGrid.jsx — ground-layer atmosphere for the city.
 * Layers (bottom → top):
 *   1. CSS grid lines  (very subtle cyan)
 *   2. Street lines    (4 roads via Street.jsx)
 *   3. Scanline FX     (barely-visible moving stripe)
 *   4. Ambient glows   (corner radial gradients)
 */
export default function CityGrid() {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: "#0a0a1a",
        zIndex: 0,
        overflow: "hidden",
      }}
    >
      {/* ── LAYER 1 — Grid lines ─────────────────────────────── */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: [
            "linear-gradient(rgba(0,245,255,0.06) 1px, transparent 1px)",
            "linear-gradient(90deg, rgba(0,245,255,0.06) 1px, transparent 1px)",
          ].join(", "),
          backgroundSize: "40px 40px",
          pointerEvents: "none",
        }}
      />

      {/* ── LAYER 2 — Streets ────────────────────────────────── */}
      {/* horizontal centre */}
      <Street direction="horizontal" position="50%" />
      {/* vertical centre */}
      <Street direction="vertical" position="50%" />
      {/* horizontal upper */}
      <Street direction="horizontal" position="30%" />
      {/* vertical left */}
      <Street direction="vertical" position="30%" />

      {/* ── LAYER 3 — Scanline overlay ───────────────────────── */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(transparent 50%, rgba(0,245,255,0.07) 50%)",
          backgroundSize: "100% 4px",
          animation: "scanline 8s linear infinite",
          opacity: 0.03,
          pointerEvents: "none",
          zIndex: 3,
        }}
      />

      {/* ── LAYER 4 — Ambient corner glows ───────────────────── */}
      {/* top-left  — cyan */}
      <div
        style={{
          position: "absolute",
          top: -60,
          left: -60,
          width: 220,
          height: 220,
          background:
            "radial-gradient(circle, rgba(0,245,255,0.18) 0%, transparent 70%)",
          opacity: 0.08,
          pointerEvents: "none",
          zIndex: 1,
        }}
      />
      {/* top-right — purple */}
      <div
        style={{
          position: "absolute",
          top: -60,
          right: -60,
          width: 220,
          height: 220,
          background:
            "radial-gradient(circle, rgba(180,0,255,0.18) 0%, transparent 70%)",
          opacity: 0.08,
          pointerEvents: "none",
          zIndex: 1,
        }}
      />
      {/* bottom-left — green */}
      <div
        style={{
          position: "absolute",
          bottom: -60,
          left: -60,
          width: 220,
          height: 220,
          background:
            "radial-gradient(circle, rgba(0,255,136,0.18) 0%, transparent 70%)",
          opacity: 0.08,
          pointerEvents: "none",
          zIndex: 1,
        }}
      />
      {/* bottom-right — pink */}
      <div
        style={{
          position: "absolute",
          bottom: -60,
          right: -60,
          width: 220,
          height: 220,
          background:
            "radial-gradient(circle, rgba(255,0,110,0.18) 0%, transparent 70%)",
          opacity: 0.08,
          pointerEvents: "none",
          zIndex: 1,
        }}
      />
    </div>
  );
}
