import { useCallback } from "react";
import { useCityContext } from "../context/CityContext";

/**
 * Module-level singletons — shared across every hook instance.
 * This prevents timer conflicts when multiple components call useCharacter(),
 * and lets moveTo always read the freshest character position even in
 * long-running async flows where the closure would be stale.
 */
let _walkTimer    = null;
let _currentPos   = { x: 50, y: 50 }; // always current characterPosition

function clearWalkTimer() {
  if (_walkTimer) { clearTimeout(_walkTimer); _walkTimer = null; }
}

export default function useCharacter() {
  const {
    characterPosition,
    setCharacterPosition,
    setCharacterState,
    setFacingDirection,
    setMoveDuration,
  } = useCityContext();

  // Keep module-level position in sync on every render
  _currentPos = characterPosition;

  /**
   * moveTo(targetX, targetY, onArrival?)
   * Reads position from _currentPos (always fresh) so it is safe to call
   * from inside long-running async functions with stale closures.
   */
  const moveTo = useCallback(
    (targetX, targetY, onArrival) => {
      return new Promise((resolve) => {
        clearWalkTimer();

        const dx = targetX - _currentPos.x;
        const dy = targetY - _currentPos.y;

        let direction;
        if (Math.abs(dx) > Math.abs(dy)) {
          direction = dx > 0 ? "right" : "left";
        } else {
          direction = dy > 0 ? "down" : "up";
        }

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
    [] // no position dep needed — reads from _currentPos
  );

  /** enterBuilding — shrink animation, resolves after 600ms */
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

  /** exitBuilding — appear animation, then walk to target */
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

  return { moveTo, enterBuilding, exitBuilding };
}
