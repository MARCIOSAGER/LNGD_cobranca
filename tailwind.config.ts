import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        gold: { DEFAULT: "#c9a54e", light: "#ddc06e", dim: "#8b7432", bg: "rgba(201,165,78,0.08)" },
        dark: { DEFAULT: "#0a0c10", card: "#12151c", surface: "#1a1e28" },
      },
      fontFamily: {
        display: ["Playfair Display", "serif"],
      },
    },
  },
  plugins: [],
};

export default config;
