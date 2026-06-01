/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        neonCyan: "#00f5ff",
        neonPurple: "#b400ff",
        neonGreen: "#00ff88",
        neonPink: "#ff006e",
        cityBg: "#0a0a1a",
        buildingBg: "#0d0d2b",
        cardBg: "#111133",
        borderGlow: "#1a1a4e",
      },
    },
  },
  plugins: [],
};
