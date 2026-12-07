import type { Config } from "tailwindcss";

/**
 * FITELLE design tokens.
 * All color values were read from the Figma file (node-level design context).
 * Do not add colors here unless they are confirmed in Figma.
 */
const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#111111",        // primary text, primary buttons, active nav, footer background
        charcoal: "#222222",   // body text, Charcoal swatch
        muted: "#5e5e5c",      // secondary text, inactive nav
        sand: "#c8b8a5",       // footer link text, swatch borders
        sandbg: "#e8dfd2",     // hero section background
        stone: "#f2f0ec",      // hero image panel background
        line: "#e4e2de",       // card and section borders
        ivory: "#f8f6f2",      // Ivory swatch
      },
      fontFamily: {
        serif: ["var(--font-playfair)", "Georgia", "serif"],
        sans: ["var(--font-poppins)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        pill: "9999px",
      },
      boxShadow: {
        swatch: "0 0 0 2px #ffffff, 0 0 0 4px #111111",
      },
    },
  },
  plugins: [],
};

export default config;
