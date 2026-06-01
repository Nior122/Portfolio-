import { motion } from "framer-motion";
import NeonHeading from "../ui/NeonHeading";
import useCity from "../../hooks/useCity";
import { services } from "../../data/content";

const C = "#00f5ff";

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};
const item = {
  hidden:  { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

export function ServicesSection() {
  const { navigateToSection } = useCity();

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="visible"
      style={{ maxWidth: 600, margin: "0 auto" }}
    >
      {/* ── Heading ───────────────────────────────────────── */}
      <motion.div variants={item} style={{ marginBottom: 12 }}>
        <NeonHeading text="SERVICES.JSON" color={C} />
      </motion.div>

      <motion.p variants={item} style={{
        fontSize: 12, color: "rgba(255,255,255,0.6)", marginBottom: 24,
      }}>
        What I build for clients and businesses.
      </motion.p>

      {/* ── Service cards ─────────────────────────────────── */}
      {services.map(s => (
        <motion.div
          key={s.number}
          variants={item}
          whileHover={{ borderColor: `${C}88`, boxShadow: `0 0 20px rgba(0,245,255,0.15)` }}
          style={{
            background: "#111133",
            border: `1px solid rgba(0,245,255,0.3)`,
            borderRadius: 8, padding: 20, marginBottom: 16,
            transition: "border-color 0.2s, box-shadow 0.2s",
          }}
        >
          {/* Top row */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
            <span style={{ fontSize: 28 }}>{s.icon}</span>
            <span style={{
              fontSize: 32, fontWeight: 700,
              color: "rgba(0,245,255,0.12)",
              fontFamily: "'Courier New', monospace", lineHeight: 1,
            }}>
              {s.number}
            </span>
          </div>

          <h3 style={{ fontSize: 18, fontWeight: 700, color: "#fff", marginBottom: 8 }}>
            {s.name}
          </h3>
          <p style={{
            fontSize: 13, color: "rgba(255,255,255,0.65)",
            lineHeight: 1.5, marginBottom: 12,
          }}>
            {s.description}
          </p>

          {/* Features */}
          <div style={{ display: "flex", flexDirection: "column", gap: 4, marginBottom: 12 }}>
            {s.features.map(f => (
              <span key={f} style={{
                fontSize: 12, color: "rgba(0,245,255,0.8)",
                fontFamily: "'Courier New', monospace",
              }}>
                → {f}
              </span>
            ))}
          </div>

          {/* Price & CTA */}
          <div style={{
            display: "flex", justifyContent: "space-between", alignItems: "center",
            marginTop: 12, paddingTop: 12,
            borderTop: "1px solid rgba(0,245,255,0.1)",
          }}>
            <span style={{
              fontSize: 11, color: C,
              fontFamily: "'Courier New', monospace",
            }}>
              {s.price}
            </span>
            <span
              onClick={() => navigateToSection("contact")}
              style={{
                fontSize: 11, color: C, cursor: "pointer",
                fontFamily: "'Courier New', monospace",
              }}
            >
              {s.cta}
            </span>
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
}

export default ServicesSection;
