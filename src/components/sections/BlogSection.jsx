import { motion } from "framer-motion";
import content from "../../data/content";

export default function BlogSection() {
  return (
    <div className="max-w-2xl mx-auto px-8 py-12 flex flex-col gap-8">
      <motion.h2
        className="text-3xl font-bold tracking-widest"
        style={{ color: "#ff006e", textShadow: "0 0 20px #ff006e88" }}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
      >
        // LIBRARY
      </motion.h2>
      <div className="flex flex-col gap-4">
        {content.blog.map((post, i) => (
          <motion.div
            key={post.id}
            className="p-5 rounded-lg border cursor-pointer"
            style={{
              backgroundColor: "#0d0d2b",
              borderColor: "#ff006e33",
              boxShadow: "0 0 8px #ff006e11",
            }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            whileHover={{ borderColor: "#ff006e88", boxShadow: "0 0 20px #ff006e44", y: -2 }}
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-bold" style={{ color: "#ff006e" }}>
                {post.title}
              </h3>
              <span className="text-xs" style={{ color: "#ff006e55" }}>
                {post.readTime}
              </span>
            </div>
            <p className="text-xs leading-relaxed mb-2" style={{ color: "#8888bb" }}>
              {post.excerpt}
            </p>
            <p className="text-xs" style={{ color: "#ff006e44" }}>
              {post.date}
            </p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
