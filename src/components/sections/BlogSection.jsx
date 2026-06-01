import { motion } from "framer-motion";
import NeonHeading from "../ui/NeonHeading";
import { blog } from "../../data/content";

const C = "#ff006e";

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};
const item = {
  hidden:  { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

export function BlogSection() {
  const handleArticleClick = (post) => {
    if (post.link) {
      window.open(post.link, "_blank", "noopener,noreferrer");
    } else {
      alert("Coming soon...");
    }
  };

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="visible"
      style={{ maxWidth: 600, margin: "0 auto" }}
    >
      {/* ── Heading ───────────────────────────────────────── */}
      <motion.div variants={item} style={{ marginBottom: 12 }}>
        <NeonHeading text="BLOG.RSS" color={C} />
      </motion.div>

      <motion.p variants={item} style={{
        fontSize: 12, color: "rgba(255,255,255,0.6)", marginBottom: 24,
      }}>
        Thoughts on building, AI, vibe coding, and the future of tech.
      </motion.p>

      {/* ── Blog cards ────────────────────────────────────── */}
      {blog.map((p, i) => (
        <motion.div
          key={i}
          variants={item}
          whileHover={{ borderColor: `${C}88`, boxShadow: `0 0 16px rgba(255,0,110,0.15)` }}
          style={{
            background: "#111133",
            border: `1px solid rgba(255,0,110,0.25)`,
            borderRadius: 6, padding: 16, marginBottom: 12,
            transition: "border-color 0.2s, box-shadow 0.2s",
          }}
        >
          {/* Date + read time */}
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
            <span style={{
              fontSize: 10, color: "rgba(255,255,255,0.4)",
              fontFamily: "'Courier New', monospace",
            }}>
              {p.date}
            </span>
            <span style={{
              fontSize: 10, color: "rgba(255,255,255,0.4)",
              fontFamily: "'Courier New', monospace",
            }}>
              {p.readTime} read
            </span>
          </div>

          {/* Category tag */}
          <span style={{
            fontSize: 9, color: C,
            fontFamily: "'Courier New', monospace",
            border: `1px solid rgba(255,0,110,0.3)`,
            borderRadius: 2, padding: "2px 8px",
            display: "inline-block", marginBottom: 8,
          }}>
            {p.category}
          </span>

          <h3 style={{
            fontSize: 16, fontWeight: 700, color: "#fff",
            lineHeight: 1.3, marginBottom: 8,
          }}>
            {p.title}
          </h3>

          <p style={{
            fontSize: 12, color: "rgba(255,255,255,0.55)",
            lineHeight: 1.5, marginBottom: 10,
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}>
            {p.excerpt}
          </p>

          <div style={{ textAlign: "right" }}>
            <span
              onClick={() => handleArticleClick(p)}
              title={p.link ? "Read article" : "Coming soon"}
              style={{
                fontSize: 11,
                color: p.link ? C : "rgba(255,0,110,0.4)",
                cursor: "pointer",
                fontFamily: "'Courier New', monospace",
              }}
            >
              READ ARTICLE →
            </span>
          </div>
        </motion.div>
      ))}

      {/* ── Bottom CTA ────────────────────────────────────── */}
      <motion.div variants={item} style={{ textAlign: "center", marginTop: 16, paddingBottom: 8 }}>
        <span style={{
          fontSize: 10, color: "rgba(255,255,255,0.3)",
          fontFamily: "'Courier New', monospace",
        }}>
          More articles coming soon...
          <motion.span
            animate={{ opacity: [1, 0, 1] }}
            transition={{ duration: 0.8, repeat: Infinity }}
          >|</motion.span>
        </span>
      </motion.div>
    </motion.div>
  );
}

export default BlogSection;
