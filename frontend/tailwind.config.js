/** @type {import('tailwindcss').Config} */
import { heroui } from "@heroui/react";

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx,mjs}",
    "./node_modules/@heroui/react/node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx,mjs}",
    "../node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx,mjs}",
    "../node_modules/.pnpm/@heroui+theme*/node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx,mjs}",
    "../packages/shared/src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      spacing: {
        4.5: "1.125rem",
      },
      colors: {
        meraki: {
          teal: "#006D77",
          "teal-hover": "#00565E",
          "deep-teal": "#04434D",
          lavender: "#8A4FFF",
          "lavender-hover": "#7739EE",
          "soft-lavender": "#F3EEFA",
          bg: "#F8FAFC",
          surface: "#FFFFFF",
          text: "#172B35",
          muted: "#64748B",
          border: "transparent",
        },
      },
      fontFamily: {
        heading: ["'Plus Jakarta Sans'", "sans-serif"],
        body: ["Inter", "sans-serif"],
        brand: ["Poppins", "'Plus Jakarta Sans'", "sans-serif"],
      },
    },
  },
  darkMode: "class",
  plugins: [heroui()],
};
