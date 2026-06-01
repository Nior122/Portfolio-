import { motion } from "framer-motion";
import content from "../../data/content";

export default function ContactSection() {
  const { email, github, linkedin, twitter } = content.contact;
  const links = [
    { label: "EMAIL", value: email, href: `mailto:${email}`, color: "#00ff88" },
    { label: "GITHUB", value: "josephchinecherem", href: github, color: "#00f5ff" },
    { label: "LINKEDIN", value: "josephchinecherem", href: linkedin, color: "#b400ff" },
    { label: "TWITTER", value: "@josephchinecherem", href: twitter, color: "#ff006e" },
  ];

  return (
    <div className="max-w-2xl mx-auto px-8 py-12 flex flex-col gap-8">
      <motion.h2
        className="text-3xl font-bold tracking-widest"
        style={{ color: "#00ff88", textShadow: "0 0 20px #00ff8888" }}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
      >
        // CONTACT
      </motion.h2>
      <p className="text-sm" style={{ color: "#8888bb" }}>
        Want to collaborate? Send a signal from any channel below.
      </p>
      <div className="flex flex-col gap-3">
        {links.map((link, i) => (
          <motion.a
            key={link.label}
            href={link.href}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-4 p-4 rounded-lg border no-underline"
            style={{
              backgroundColor: "#0d0d2b",
              borderColor: `${link.color}33`,
              color: link.color,
            }}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            whileHover={{
              borderColor: link.color,
              boxShadow: `0 0 16px ${link.color}55`,
              x: 4,
            }}
          >
            <span className="text-xs tracking-widest font-bold w-20">{link.label}</span>
            <span className="text-sm">{link.value}</span>
            <span className="ml-auto">→</span>
          </motion.a>
        ))}
      </div>
    </div>
  );
}
