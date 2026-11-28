import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import path from "path";

export default defineConfig({
  resolve: {
    alias: {
      "@meraki/shared": path.resolve(__dirname, "../packages/shared/src"),
      "src": path.resolve(__dirname, "src"),
    },
  },
  server: {
    port: 3000,
    proxy: {
      "/api": {
        target: "http://localhost:4000",
        changeOrigin: true,
      },
      "/uploads": {
        target: "http://localhost:4000",
        changeOrigin: true,
      },
    },
  },
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.ico", "pwa-icons/*.png"],
      manifest: {
        name: "Coaching Institute",
        short_name: "Coaching",
        description: "Coaching Institute Management App",
        theme_color: "#006FEE",
        background_color: "#ffffff",
        display: "standalone",
        start_url: "/",
        icons: [
          { src: "/pwa-icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/pwa-icons/icon-512.png", sizes: "512x512", type: "image/png" },
        ],
      },
    }),
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules")) {
            const normalized = id.replace(/\\/g, "/");
            if (normalized.includes("framer-motion")) {
              return "vendor-motion";
            }
            if (
              normalized.includes("@heroui") ||
              normalized.includes("@react-aria") ||
              normalized.includes("@react-stately") ||
              normalized.includes("@react-types")
            ) {
              return "vendor-heroui";
            }
            if (
              /\/node_modules\/(react|react-dom|react-router-dom|react-router|scheduler)\//.test(
                normalized
              )
            ) {
              return "vendor-react";
            }
            if (
              normalized.includes("@tanstack/react-query") ||
              normalized.includes("axios")
            ) {
              return "vendor-query";
            }
            if (normalized.includes("lucide-react")) {
              return "vendor-icons";
            }
            if (
              normalized.includes("react-hook-form") ||
              normalized.includes("zod") ||
              normalized.includes("@hookform")
            ) {
              return "vendor-forms";
            }
          }
        },
      },
    },
    chunkSizeWarningLimit: 850,
  },
});

