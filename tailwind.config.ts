import type { Config } from "tailwindcss";

/**
 * Design token THUNDER STRENGTH
 * Palette vincolante: blu bandiera, rosso bandiera (solo accenti/CTA), bianco,
 * nero "telaio macchina" come base, grafite per superfici, grigio acciaio per testi secondari.
 */
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./hooks/**/*.{ts,tsx}"],
  theme: {
    screens: {
      xs: "375px",
      sm: "640px",
      md: "768px",
      lg: "1024px",
      xl: "1280px",
      "3xl": "1920px",
    },
    extend: {
      colors: {
        blue: { DEFAULT: "#0A3161", deep: "#07244A", light: "#1B4A85" },
        red: { DEFAULT: "#B31942", light: "#E0496E", dark: "#8E1234" },
        chassis: "#0B0D12",
        graphite: { DEFAULT: "#14171F", 2: "#1C2029", 3: "#262B36" },
        steel: { DEFAULT: "#8A93A6", light: "#B7BECC" },
        silver: "#C9CED8",
      },
      fontFamily: {
        display: ["var(--font-barlow)", "Arial Narrow", "sans-serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      fontSize: {
        hero: ["clamp(4rem, 11vw, 11.25rem)", { lineHeight: "0.9", letterSpacing: "-0.02em" }],
        mega: ["clamp(3rem, 8vw, 8.5rem)", { lineHeight: "0.9", letterSpacing: "-0.02em" }],
        display: ["clamp(2.5rem, 5.5vw, 5.5rem)", { lineHeight: "0.9", letterSpacing: "-0.015em" }],
        title: ["clamp(1.75rem, 3vw, 2.75rem)", { lineHeight: "0.95", letterSpacing: "-0.01em" }],
      },
      letterSpacing: { eyebrow: "0.3em", wide2: "0.18em" },
      spacing: {
        section: "clamp(6rem, 14vw, 12rem)",
        gutter: "clamp(1.25rem, 4vw, 4rem)",
      },
      maxWidth: { site: "1680px" },
      borderRadius: { card: "24px" },
      transitionTimingFunction: {
        "expo-out": "cubic-bezier(0.16, 1, 0.3, 1)",
        "power3-out": "cubic-bezier(0.215, 0.61, 0.355, 1)",
        "power3-inout": "cubic-bezier(0.645, 0.045, 0.355, 1)",
      },
      transitionDuration: { 800: "800ms", 1200: "1200ms" },
      keyframes: {
        marquee: { from: { transform: "translate3d(0,0,0)" }, to: { transform: "translate3d(-50%,0,0)" } },
        grain: {
          "0%,100%": { transform: "translate(0,0)" },
          "20%": { transform: "translate(-5%,3%)" },
          "40%": { transform: "translate(4%,-6%)" },
          "60%": { transform: "translate(-3%,5%)" },
          "80%": { transform: "translate(6%,-2%)" },
        },
        shine: { from: { transform: "translateX(-120%) skewX(-12deg)" }, to: { transform: "translateX(220%) skewX(-12deg)" } },
      },
      animation: {
        marquee: "marquee 40s linear infinite",
        grain: "grain 0.9s steps(5) infinite",
        shine: "shine 1.1s cubic-bezier(0.16,1,0.3,1)",
      },
    },
  },
  plugins: [],
};

export default config;
