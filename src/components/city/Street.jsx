/**
 * Street.jsx
 * A single road line — horizontal or vertical.
 * Props:
 *   direction: "horizontal" | "vertical"
 *   position:  percentage string, e.g. "50%"
 */
export default function Street({ direction, position }) {
  const isH = direction === "horizontal";

  const wrapStyle = {
    position: "absolute",
    pointerEvents: "none",
    zIndex: 2,
    ...(isH
      ? { top: position, left: 0, width: "100%", height: "8px", transform: "translateY(-50%)" }
      : { left: position, top: 0, height: "100%", width: "8px", transform: "translateX(-50%)" }),
    background: isH
      ? "linear-gradient(90deg, transparent 0%, rgba(0,245,255,0.2) 20%, rgba(0,245,255,0.2) 80%, transparent 100%)"
      : "linear-gradient(180deg, transparent 0%, rgba(0,245,255,0.2) 20%, rgba(0,245,255,0.2) 80%, transparent 100%)",
  };

  /* Dashed centre-line marking */
  const dashStyle = {
    position: "absolute",
    ...(isH
      ? {
          top: "50%",
          left: 0,
          width: "100%",
          height: "1px",
          transform: "translateY(-50%)",
          background:
            "repeating-linear-gradient(90deg, rgba(0,245,255,0.5) 0px, rgba(0,245,255,0.5) 10px, transparent 10px, transparent 22px)",
        }
      : {
          left: "50%",
          top: 0,
          height: "100%",
          width: "1px",
          transform: "translateX(-50%)",
          background:
            "repeating-linear-gradient(180deg, rgba(0,245,255,0.5) 0px, rgba(0,245,255,0.5) 10px, transparent 10px, transparent 22px)",
        }),
  };

  return (
    <div style={wrapStyle}>
      <div style={dashStyle} />
    </div>
  );
}
