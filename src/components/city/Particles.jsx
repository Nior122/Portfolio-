import { useEffect, useRef } from "react";

const COLORS  = ["#00f5ff", "#b400ff", "#00ff88", "#ff006e"];
const COUNT   = 20;

/**
 * Particles — ambient city atmosphere using canvas + requestAnimationFrame.
 * No React state is used for animation — zero re-renders per frame.
 * pointer-events: none so it never blocks taps.
 */
export default function Particles() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    /* Size canvas to full viewport */
    const resize = () => {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize, { passive: true });

    /* Create particles */
    const rand = (min, max) => Math.random() * (max - min) + min;
    const particles = Array.from({ length: COUNT }, () => ({
      x:                rand(0, canvas.width),
      y:                rand(0, canvas.height),
      size:             rand(1, 2.5),
      speedX:           rand(-0.2, 0.2),
      speedY:           rand(-0.4, -0.1),
      opacity:          rand(0.2, 0.8),
      opacityDir:       1,
      color:            COLORS[Math.floor(Math.random() * COLORS.length)],
    }));

    /* Animation loop — runs entirely outside React */
    let animId;
    const loop = () => {
      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        /* Draw */
        ctx.globalAlpha = p.opacity;
        ctx.fillStyle   = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();

        /* Move */
        p.x += p.speedX;
        p.y += p.speedY;

        /* Opacity pulse */
        p.opacity += 0.005 * p.opacityDir;
        if (p.opacity >= 0.8 || p.opacity <= 0.1) p.opacityDir *= -1;

        /* Wrap around edges */
        if (p.x < 0)       p.x = width;
        if (p.x > width)   p.x = 0;
        if (p.y < 0)       p.y = height;
        if (p.y > height)  p.y = 0;
      }

      ctx.globalAlpha = 1; // reset
      animId = requestAnimationFrame(loop);
    };

    loop();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 5,
      }}
    />
  );
}
