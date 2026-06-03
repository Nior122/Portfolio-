/** HUDOverlay — React overlay for HUD elements (minimap, prompts, toggles). Populated in Stage E4. */
export default function HUDOverlay() {
  return <div id="hud-overlay" style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 50 }} />;
}
