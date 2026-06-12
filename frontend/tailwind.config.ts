import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#102033",
        ocean: "#0F766E",
        mint: "#DDF7F0",
        cloud: "#F6F8FB",
        amber: "#B45309",
      },
      boxShadow: {
        soft: "0 18px 60px rgba(16, 32, 51, 0.12)",
      },
    },
  },
  plugins: [],
};

export default config;

