import { useCallback } from "react";
import { useCityContext } from "../context/CityContext";

/**
 * Module-level timer — shared across all hook instances so only one
 * character walk can be active at any time (singleton pattern).
 */
let _walkTimer = null;

function clearWalkTimer() {
  if (_walkTimer) {
    clearTimeout(_walkTimer);
    _walkTimer = null;
  }
}

/**
 * useCharacter — central hook for character movement logic.
 *
 * Exposes:
 *   position          { x, y }  — percentage coords (0-100)
 *   characterState    "idle" | "walking" | "entering" | "exiting"
 *   facingDirection   "up" | "down" | "left" | "right"
 *   moveTo(x, y, onArrival?)  — walks character, returns Promise
 *   enterBuilding(onComplete?) — shrink animation, returns Promise
 *   exitBuilding(x, y)         — appear + walk to coords, returns Promise
 */
export default function useCharacter() {
  const {
    characterPosition,
    setCharacterPosition,
    setCharacterState,
    setFacingDirection,
    setMoveDuration,
  } = useCityContext();

  /**
   * moveTo(targetX, targetY, onArrival?)
   * Walks character to percentage coords. Returns a Promise that
   * resolves when the character arrives.
   */
  const moveTo = useCallback(
    (targetX, targetY, onArrival) => {
      return new Promise((resolve) => {
        clearWalkTimer();

        const dx = targetX - characterPosition.x;
        const dy = targetY - characterPosition.y;

        // Facing direction: prefer horizontal if |dx| > |dy|
        let direction;
        if (Math.abs(dx) > Math.abs(dy)) {
          direction = dx > 0 ? "right" : "left";
        } else {
          direction = dy > 0 ? "down" : "up";
        }

        // Duration: min 0.8 s, scales linearly with distance
        const distance = Math.sqrt(dx * dx + dy * dy);
        const duration = Math.max(0.8, distance * 0.04);

        setFacingDirection(direction);
        setMoveDuration(duration);
        setCharacterState("walking");
        setCharacterPosition({ x: targetX, y: targetY });

        _walkTimer = setTimeout(() => {
          _walkTimer = null;
          setCharacterState("idle");
          if (onArrival) onArrival();
          resolve();
        }, duration * 1000);
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [characterPosition.x, characterPosition.y]
  );

  /**
   * enterBuilding(onComplete?)
   * Plays the "entering" shrink animation, then calls onComplete.
   */
  const enterBuilding = useCallback(
    (onComplete) => {
      return new Promise((resolve) => {
        clearWalkTimer();
        setCharacterState("entering");
        _walkTimer = setTimeout(() => {
          _walkTimer = null;
          if (onComplete) onComplete();
          resolve();
        }, 600);
      });
    },
    [setCharacterState]
  );

  /**
   * exitBuilding(targetX, targetY)
   * Character "pops" back, then walks to the target coords.
   */
  const exitBuilding = useCallback(
    (targetX, targetY) => {
      return new Promise((resolve) => {
        clearWalkTimer();
        setCharacterState("exiting");
        _walkTimer = setTimeout(() => {
          _walkTimer = null;
          moveTo(targetX, targetY).then(resolve);
        }, 400);
      });
    },
    [setCharacterState, moveTo]
  );

  return {
    position: characterPosition,
    characterState: undefined, // read from context directly in consumers
    facingDirection: undefined,
    moveTo,
    enterBuilding,
    exitBuilding,
  };
}
