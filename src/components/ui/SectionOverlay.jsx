import { motion } from "framer-motion";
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
        /* Fallback height for older browsers, then dvh */
        height: "calc(var(--vh, 1vh) * 100)",
        zIndex: 200,
        backgroundColor: "var(--building-bg)",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        /* Safe area support for notched devices */
        paddingTop: "env(safe-area-inset-top)",
        paddingBottom: "env(safe-area-inset-bottom)",
        willChange: "transform",
      }}
    >
      {/* ── Neon shimmer top seal ────────────────────────────── */}
      <div
        style={{
          height: 3,
          flexShrink: 0,
          background:
            "linear-gradient(90deg, transparent, var(--neon-cyan), var(--neon-purple), var(--neon-cyan), transparent)",
          backgroundSize: "200% 100%",
          animation: "shimmer 3s linear infinite",
        }}
      />

      {/* ── Top bar ───────────────────────────────────────────── */}
      <div
        style={{
          height: 56,
          flexShrink: 0,
          backgroundColor: "var(--city-bg)",
          borderBottom: "1px solid rgba(0,245,255,0.2)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 16px",
          minHeight: "var(--touch-target)",
        }}
      >
        <BackButton />
        <span
          style={{
            fontSize: 11,
            fontFamily: "var(--font-mono)",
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
          /* Momentum scroll on iOS */
          WebkitOverflowScrolling: "touch",
          /* Prevent scroll bleeding through to city behind */
          overscrollBehavior: "contain",
          /* Mobile base padding */
          padding: "20px 14px",
        }}
        /* Tablet+ padding via Tailwind */
        className="md:px-6 md:py-8"
      >
        {SectionComponent && <SectionComponent />}
      </motion.div>

      {/* ── Scanline overlay ──────────────────────────────────── */}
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
