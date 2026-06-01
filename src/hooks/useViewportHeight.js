import { useEffect } from "react";

/**
 * useViewportHeight
 *
 * iOS Safari shrinks the viewport when the address bar is visible,
 * causing elements using `100vh` to overflow. This hook sets the
 * CSS custom property `--vh` to the true 1% of the viewport height,
 * which components can use as `calc(var(--vh) * 100)` alongside
 * the modern `100dvh` as a progressive enhancement.
 *
 * Updates on: mount, resize, orientationchange.
 */
export default function useViewportHeight() {
  useEffect(() => {
    const setVH = () => {
      document.documentElement.style.setProperty(
        "--vh",
        `${window.innerHeight * 0.01}px`
      );
    };

    // Set immediately on mount
    setVH();

    window.addEventListener("resize", setVH, { passive: true });
    window.addEventListener("orientationchange", setVH, { passive: true });

    return () => {
      window.removeEventListener("resize", setVH);
      window.removeEventListener("orientationchange", setVH);
    };
  }, []);
}
