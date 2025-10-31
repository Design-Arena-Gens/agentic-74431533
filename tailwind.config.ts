import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
    "./data/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      fontFamily: {
        synth: ["var(--font-press-start)", "cursive"],
        display: ["var(--font-orbitron)", "sans-serif"],
        body: ["var(--font-inter)", "sans-serif"]
      },
      colors: {
        neon: {
          pink: "#ff71ce",
          blue: "#01cdfe",
          yellow: "#fffb96",
          green: "#05ffa1"
        },
        midnight: {
          DEFAULT: "#0b0320",
          deep: "#05000f",
          glow: "#1b0932"
        }
      },
      backgroundImage: {
        grid: "radial-gradient(circle at center, rgba(1, 205, 254, 0.4) 0, rgba(1, 205, 254, 0.1) 35%, transparent 70%)"
      }
    }
  },
  plugins: []
};

export default config;
