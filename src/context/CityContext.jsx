import { createContext, useContext, useState } from "react";

const CityContext = createContext(null);

export function CityProvider({ children }) {
  const [activeSection, setActiveSection] = useState(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [characterPosition, setCharacterPosition] = useState({ x: 50, y: 50 });
  const [characterState, setCharacterState] = useState("idle");
  // Stage 3 additions — facing direction & current move duration
  const [facingDirection, setFacingDirection] = useState("down");
  const [moveDuration, setMoveDuration] = useState(0.8);

  return (
    <CityContext.Provider
      value={{
        activeSection,
        isTransitioning,
        characterPosition,
        characterState,
        facingDirection,
        moveDuration,
        setActiveSection,
        setIsTransitioning,
        setCharacterPosition,
        setCharacterState,
        setFacingDirection,
        setMoveDuration,
      }}
    >
      {children}
    </CityContext.Provider>
  );
}

export function useCityContext() {
  const ctx = useContext(CityContext);
  if (!ctx) {
    throw new Error("useCityContext must be used within a CityProvider");
  }
  return ctx;
}

export default CityContext;
