import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ivory: { 50: "#FDFBF7", 100: "#FAF7F2", 200: "#F2ECE1", 300: "#E5DBC9" },
        purple: { deep: "#3B0764", royal: "#4C1D95", plum: "#2E054E", soft: "#F5F0FA" },
        gold: { DEFAULT: "#C9A227", light: "#E5C76B", dark: "#9A7B16", muted: "#F7F1DC" },
      },
      fontFamily: {
        serif: ["var(--font-cormorant)", "Georgia", "serif"],
        sans: ["var(--font-jakarta)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 10px 30px -10px rgba(59, 7, 100, 0.08)",
        gold: "0 8px 24px -6px rgba(201, 162, 39, 0.35)",
      },
      animation: { "fade-up": "fadeUp 0.5s ease-out forwards" },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
