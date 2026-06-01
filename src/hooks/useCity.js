import { useRef } from "react";
import { useCityContext } from "../context/CityContext";
import useCharacter from "./useCharacter";

/**
 * useCity — city-level orchestration hook.
 *
 * Exposes:
 *   buildingRefs         useRef({}) — stores DOM refs keyed by building id
 *   getTargetPosition    (id) → { x, y } in percent — door position of building
 *   handleBuildingTap    async (id) — walk → pause → enter → open section
 *   handleBackToCity     async ()   — close section → exit building → return to plaza
 */
export default function useCity() {
  const {
    isTransitioning,
    characterPosition,
    setIsTransitioning,
    setActiveSection,
    setFacingDirection,
  } = useCityContext();

  const character = useCharacter();

  /** DOM ref map: buildingRefs.current["home"] = <div> */
  const buildingRefs = useRef({});

  /** Remembers where the character was when it entered a building */
  const lastBuildingPosition = useRef({ x: 50, y: 50 });

  /**
   * getTargetPosition(buildingId)
   * Uses getBoundingClientRect to find the building's door position at runtime.
   * Returns { x, y } as viewport percentages.
   */
  const getTargetPosition = (buildingId) => {
    const el = buildingRefs.current[buildingId];
    if (!el) {
      console.warn("[useCity] No ref found for:", buildingId);
      return { x: 50, y: 50 };
    }
    const rect = el.getBoundingClientRect();
    return {
      x: ((rect.left + rect.width / 2) / window.innerWidth) * 100,
      y: ((rect.top + rect.height * 0.85) / window.innerHeight) * 100,
    };
  };

  /**
   * handleBuildingTap(buildingId)
   * Full walk → pause → enter → reveal section sequence.
   */
  const handleBuildingTap = async (buildingId) => {
    if (isTransitioning) return;

    setIsTransitioning(true);

    // Snap door coordinates at tap time (before any animation)
    const target = getTargetPosition(buildingId);
    lastBuildingPosition.current = { ...target };

    // 1. Walk to door
    await character.moveTo(target.x, target.y);

    // 2. Turn to face the door (always "up" — building entrance)
    setFacingDirection("up");

    // 3. Brief pause at the door
    await new Promise((r) => setTimeout(r, 200));

    // 4. Entering animation
    console.log("Entering:", buildingId);
    await character.enterBuilding();

    // 5. Open section & release transition lock
    setActiveSection(buildingId);
    setIsTransitioning(false);
  };

  /**
   * handleBackToCity()
   * Closes the section overlay, pops character back, walks to plaza.
   */
  const handleBackToCity = async () => {
    if (isTransitioning) return;

    setIsTransitioning(true);

    // Close section (overlay starts exit animation)
    setActiveSection(null);

    // Wait for overlay exit animation
    await new Promise((r) => setTimeout(r, 300));

    // Character exits from last building door position, walks to plaza (50, 50)
    await character.exitBuilding(50, 50);

    setIsTransitioning(false);
  };

  return {
    buildingRefs,
    getTargetPosition,
    handleBuildingTap,
    handleBackToCity,
    characterPosition,
  };
}
