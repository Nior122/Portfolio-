import { AnimatePresence } from "framer-motion";
import { CityProvider } from "./context/CityContext";
import { useCityContext } from "./context/CityContext";
import CityMap from "./components/city/CityMap";
import LoadingScreen from "./components/ui/LoadingScreen";
import HintText from "./components/ui/HintText";
import SectionOverlay from "./components/ui/SectionOverlay";
import useViewportHeight from "./hooks/useViewportHeight";

/**
 * CityApp — inner component with access to CityContext.
 * Also calls useViewportHeight to fix iOS Safari 100vh bug.
 */
function CityApp() {
  const { activeSection } = useCityContext();

  // Fix iOS Safari viewport height (sets --vh CSS custom property)
  useViewportHeight();

  return (
    <>
      <LoadingScreen />
      <CityMap />
      <HintText />
      <AnimatePresence mode="wait">
        {activeSection && (
          <SectionOverlay key={activeSection} />
        )}
      </AnimatePresence>
    </>
  );
}

export default function App() {
  return (
    <CityProvider>
      <CityApp />
    </CityProvider>
  );
}
