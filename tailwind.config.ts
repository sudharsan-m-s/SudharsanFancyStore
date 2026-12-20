import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        porcelain: "#F6F9FC",
        frost: "#FFFFFF",
        glacier: "#EDF3FA",
        "sky-wash": "#E2ECF7",
        sapphire: "#0A192F",
        "deep-navy": "#0F294A",
        cobalt: "#2563EB",
        "ice-blue": "#60A5FA",
        steel: "#475569",
        ink: "#0F172A",
        ivory: { 50: "#FFFFFF", 100: "#F6F9FC", 200: "#EDF3FA", 300: "#E2ECF7" },
        purple: { deep: "#0A192F", royal: "#2563EB", plum: "#0F294A", soft: "#EDF3FA" },
        gold: { DEFAULT: "#60A5FA", light: "#DBEAFE", dark: "#2563EB", muted: "#EFF6FF" },
      },
      fontFamily: {
        serif: ["var(--font-cormorant)", "Georgia", "serif"],
        sans: ["var(--font-jakarta)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 8px 24px -16px rgba(15, 41, 74, 0.18)",
        gold: "0 8px 24px -12px rgba(37, 99, 235, 0.25)",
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
