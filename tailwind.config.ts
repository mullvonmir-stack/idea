import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Festes Farb-Theme der App.
        cream: "#FDFBF7", // warmes Creme-Beige (Hintergrund)
        ink: "#1E293B", // tiefes Dunkelblau (Texte / Karten)
        sage: "#86EFAC", // sanftes Salbeigruen (Akzent / Fortschritt / Buttons)
      },
      fontFamily: {
        sans: [
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};

export default config;
