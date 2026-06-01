import { useCityContext } from "../context/CityContext";
import useCharacter from "./useCharacter";

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Module-level singletons — shared across ALL useCity() hook instances.
 *
 * This is critical: section components also call useCity() for CTA
 * navigation, but they don't attach building DOM refs. By keeping these
 * at module scope, every caller reads the same data regardless of which
 * component instantiated the hook.
 */
let _buildingRefs    = {};                // { [id]: HTMLElement }
let _lastBuildingPos = { x: 50, y: 50 }; // door position of last entered building
let _visitedBuildings = new Set();        // ids of visited buildings

/**
 * useCity — city-level orchestration hook.
 *
 * Exposes:
 *   buildingRefs       ref-like { current: _buildingRefs } — shared module-level
 *   visitedBuildings   ref-like { current: Set }           — shared module-level
 *   getTargetPosition  (id) → { x, y }%
 *   handleBuildingTap  async (id) — walk → pause → enter → open section
 *   handleBackToCity   async ()   — ordered exit sequence back to plaza
 *   navigateToSection  async (id) — close current section → go to new building
 *   characterPosition  from context (convenience)
 */
export default function useCity() {
  const {
    isTransitioning,
    characterPosition,
    setIsTransitioning,
    setActiveSection,
    setCharacterPosition,
    setCharacterState,
    setFacingDirection,
  } = useCityContext();

  const character = useCharacter();

  /* Ref-like proxies always backed by module-level objects */
  const buildingRefs    = { current: _buildingRefs };
  const visitedBuildings = { current: _visitedBuildings };

  /* ── Helpers ──────────────────────────────────────────────── */

  const getTargetPosition = (buildingId) => {
    const el = _buildingRefs[buildingId];
    if (!el) return { x: 50, y: 50 };
    const rect = el.getBoundingClientRect();
    return {
      x: ((rect.left + rect.width / 2) / window.innerWidth) * 100,
      y: ((rect.top + rect.height * 0.85) / window.innerHeight) * 100,
    };
  };

  /* ── Enter a building (from city map) ────────────────────── */

  const handleBuildingTap = async (buildingId) => {
    if (isTransitioning) return;

    _visitedBuildings.add(buildingId);
    setIsTransitioning(true);

    const target = getTargetPosition(buildingId);
    _lastBuildingPos = { ...target };

    await character.moveTo(target.x, target.y);
    setFacingDirection("up");
    await delay(200);
    await character.enterBuilding();

    setActiveSection(buildingId);
    setIsTransitioning(false);
  };

  /* ── Return to city from a section ───────────────────────── */

  const handleBackToCity = async () => {
    if (isTransitioning) return;

    // Step 1-4: close overlay and wait for exit animation
    setIsTransitioning(true);
    setActiveSection(null);
    await delay(500);

    // Step 5-8: spawn character at door, pause briefly
    setCharacterState("exiting");
    setCharacterPosition({ ..._lastBuildingPos });
    await delay(500);
    setCharacterState("idle");
    await delay(200);

    // Step 9-10: face down, walk to plaza
    setFacingDirection("down");
    await character.moveTo(50, 50);
    setCharacterState("idle");
    setIsTransitioning(false);
  };

  /* ── Navigate from one section directly to another ───────── */
  /**
   * navigateToSection(buildingId)
   * Called from CTA buttons inside section overlays.
   * Closes the current section → spawns character at door →
   * walks to new building → opens new section.
   */
  const navigateToSection = async (buildingId) => {
    if (isTransitioning) return;

    // Close current overlay
    setIsTransitioning(true);
    setActiveSection(null);
    await delay(500);

    // Spawn at last building door
    setCharacterState("exiting");
    setCharacterPosition({ ..._lastBuildingPos });
    await delay(500);
    setCharacterState("idle");
    await delay(100);
    setIsTransitioning(false);

    // Walk to new building (inline handleBuildingTap to avoid guard conflicts)
    _visitedBuildings.add(buildingId);
    setIsTransitioning(true);

    const target = getTargetPosition(buildingId);
    _lastBuildingPos = { ...target };

    await character.moveTo(target.x, target.y);
    setFacingDirection("up");
    await delay(200);
    await character.enterBuilding();

    setActiveSection(buildingId);
    setIsTransitioning(false);
  };

  return {
    buildingRefs,
    visitedBuildings,
    getTargetPosition,
    handleBuildingTap,
    handleBackToCity,
    navigateToSection,
    characterPosition,
  };
}
