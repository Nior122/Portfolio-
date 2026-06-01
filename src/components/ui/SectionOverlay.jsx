import { motion, AnimatePresence } from "framer-motion";
import { useCityContext } from "../../context/CityContext";
import buildings from "../../data/buildings";
import BackButton from "./BackButton";
import HomeSection from "../sections/HomeSection";
import AboutSection from "../sections/AboutSection";
import ProjectsSection from "../sections/ProjectsSection";
import SkillsSection from "../sections/SkillsSection";
import ServicesSection from "../sections/ServicesSection";
import ExperienceSection from "../sections/ExperienceSection";
import ContactSection from "../sections/ContactSection";
import BlogSection from "../sections/BlogSection";

const sectionMap = {
  home: HomeSection,
  about: AboutSection,
  projects: ProjectsSection,
  skills: SkillsSection,
  services: ServicesSection,
  experience: ExperienceSection,
  contact: ContactSection,
  blog: BlogSection,
};

/** Spring slide-up from bottom, spring slide-down on exit */
const overlayVariants = {
  hidden: { y: "100%", opacity: 0 },
  visible: {
    y: "0%",
    opacity: 1,
    transition: { type: "spring", damping: 30, stiffness: 200 },
  },
  exit: {
    y: "100%",
    opacity: 0,
    transition: { duration: 0.4, ease: "easeInOut" },
  },
};

export default function SectionOverlay() {
  const { activeSection } = useCityContext();

  const SectionComponent = sectionMap[activeSection];

  /* Find the matching building to display label/section name in the top bar */
  const building = buildings.find((b) => b.id === activeSection);
  const sectionLabel = building
    ? `${building.label} / ${building.section}`
    : activeSection?.toUpperCase() ?? "";

  return (
    <motion.div
      key={activeSection}
      variants={overlayVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 200,
        backgroundColor: "#0d0d2b",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden", /* outer wrapper never scrolls */
      }}
    >
      {/* ── Neon shimmer top seal ────────────────────────────── */}
      <div
        style={{
          height: 3,
          flexShrink: 0,
          background:
            "linear-gradient(90deg, transparent, #00f5ff, #b400ff, #00f5ff, transparent)",
          backgroundSize: "200% 100%",
          animation: "shimmer 3s linear infinite",
        }}
      />

      {/* ── Top bar (fixed height, never scrolls) ────────────── */}
      <div
        style={{
          height: 56,
          flexShrink: 0,
          backgroundColor: "#0a0a1a",
          borderBottom: "1px solid rgba(0,245,255,0.2)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 16px",
        }}
      >
        {/* Back button — left */}
        <BackButton />

        {/* Section name — right */}
        <span
          style={{
            fontSize: 11,
            fontFamily: "'Courier New', monospace",
            color: "rgba(0,245,255,0.6)",
            letterSpacing: "2px",
            textTransform: "uppercase",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            maxWidth: "55%",
            textAlign: "right",
          }}
        >
          {sectionLabel}
        </span>
      </div>

      {/* ── Scrollable content area ───────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.4 }}
        style={{
          flex: 1,
          overflowY: "auto",
          overflowX: "hidden",
          WebkitOverflowScrolling: "touch",
          /* Responsive padding via inline calculation */
          padding: "24px 16px",
        }}
        className="md:px-6 md:py-8"
      >
        {SectionComponent && <SectionComponent />}
      </motion.div>

      {/* ── Subtle scanline overlay ───────────────────────────── */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,245,255,0.012) 2px, rgba(0,245,255,0.012) 4px)",
          pointerEvents: "none",
          zIndex: 0,
        }}
      />
    </motion.div>
  );
}
