import type { Config } from "tailwindcss";

/**
 * Tokens de marca CrediAyudarte portados desde la landing
 * (Desktop/crediayudarte/css/styles.css). Misma identidad visual.
 */
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          green: "#8DB336",
          greenDark: "#70A63B",
          yellow: "#F1CF00",
          yellowDark: "#E8BB00",
          blueGray: "#BAC6D3",
          blueGrayDark: "#A5BACE",
          light: "#EDEEF0",
          dark: "#5B5B5F",
          text: "#7A7A7A",
          ink: "#333333",
        },
      },
      fontFamily: {
        sans: ["var(--font-roboto)", "system-ui", "Arial", "sans-serif"],
        slab: ["var(--font-roboto-slab)", "Georgia", "serif"],
      },
      opacity: {
        2: "0.02",
        6: "0.06",
        12: "0.12",
        15: "0.15",
        85: "0.85",
      },
      borderRadius: {
        pill: "50px",
        brand: "16px",
        "brand-sm": "10px",
      },
      boxShadow: {
        soft: "0 10px 30px rgba(91, 91, 95, 0.08)",
        card: "0 15px 35px rgba(91, 91, 95, 0.10)",
        lift: "0 25px 45px rgba(91, 91, 95, 0.15)",
        "green-glow": "0 10px 25px rgba(141, 179, 54, 0.35)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "ping-pulse": {
          "0%": { boxShadow: "0 0 0 0 rgba(141, 179, 54, 0.55)" },
          "70%": { boxShadow: "0 0 0 7px rgba(141, 179, 54, 0)" },
          "100%": { boxShadow: "0 0 0 0 rgba(141, 179, 54, 0)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.6s cubic-bezier(0.16, 1, 0.3, 1) both",
        "ping-pulse": "ping-pulse 2s infinite",
      },
    },
  },
  plugins: [],
};

export default config;
