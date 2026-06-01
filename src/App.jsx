import { AnimatePresence } from "framer-motion";
import { CityProvider } from "./context/CityContext";
import { useCityContext } from "./context/CityContext";
import CityMap from "./components/city/CityMap";
import LoadingScreen from "./components/ui/LoadingScreen";
import HintText from "./components/ui/HintText";
import SectionOverlay from "./components/ui/SectionOverlay";

/**
 * CityApp — inner component that can read from CityContext.
 * Separated from App so that useCityContext() works inside CityProvider.
 */
function CityApp() {
  const { activeSection } = useCityContext();

  return (
    <>
      {/* Loading screen — auto-dismisses after init */}
      <LoadingScreen />

      {/* City map — always rendered behind the overlay */}
      <CityMap />

      {/* First-load hint — auto-dismisses after 4 s */}
      <HintText />

      {/* Section overlay — slides up when activeSection is set */}
      <AnimatePresence mode="wait">
        {activeSection && (
          <SectionOverlay key={activeSection} />
        )}
      </AnimatePresence>
    </>
  );
}

/**
 * App — root component. Provides city context to the entire tree.
 */
export default function App() {
  return (
    <CityProvider>
      <CityApp />
    </CityProvider>
  );
}
