import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import path from "path";

const createBackendProxyEntry = () => ({
  target: "http://localhost:4000",
  changeOrigin: true,
  configure: (proxy) => {
    proxy.on("proxyReq", (proxyReq) => {
      // Strip browser Origin on same-origin Vite proxy forwarding so Fastify CORS check passes cleanly
      proxyReq.removeHeader("origin");
    });
  },
});

const apiProxy = {
  "/trpc": createBackendProxyEntry(),
  "/api": createBackendProxyEntry(),
  "/uploads": createBackendProxyEntry(),
};

const nonBlockingCssPlugin = () => ({
  name: "non-blocking-css",
  transformIndexHtml: {
    order: "post",
    handler(html) {
      return html.replace(
        /<link\s+rel="stylesheet"\s+([^>]*href="\/assets\/[^"]+\.css"[^>]*)>/gi,
        '<link rel="preload" as="style" $1 onload="this.onload=null;this.rel=\'stylesheet\'"><noscript><link rel="stylesheet" $1></noscript>'
      );
    },
  },
});

export default defineConfig({
  resolve: {
    alias: {
      "@meraki/shared": path.resolve(__dirname, "../packages/shared/src"),
      "src": path.resolve(__dirname, "src"),
    },
  },
  server: {
    port: 3000,
    proxy: apiProxy,
  },
  preview: {
    port: 4173,
    strictPort: true,
    proxy: apiProxy,
  },
  plugins: [
    react(),
    nonBlockingCssPlugin(),
    VitePWA({
      registerType: "autoUpdate",
      injectRegister: "script-defer",
      includeAssets: [
        "favicon.ico",
        "favicon-32x32.png",
        "apple-touch-icon.png",
        "pwa-icons/*.png",
      ],
      manifest: {
        name: "Meraki Group Tuition Classes",
        short_name: "Meraki",
        description: "Meraki Group Tuition Classes — Student & Admin Portal",
        theme_color: "#0F6B70",
        background_color: "#ffffff",
        display: "standalone",
        start_url: "/",
        icons: [
          {
            src: "/pwa-icons/icon-192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/pwa-icons/icon-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/pwa-icons/icon-maskable-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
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
              normalized.includes("@heroui/system") ||
              normalized.includes("@heroui/theme") ||
              normalized.includes("@heroui/shared-utils") ||
              normalized.includes("@heroui/react-rsc-utils") ||
              normalized.includes("@heroui/aria-utils")
            ) {
              return "vendor-heroui-core";
            }
            if (
              /\/node_modules\/(react|react-dom|react-router-dom|react-router|scheduler)\//.test(
                normalized
              )
            ) {
              return "vendor-react";
            }
            if (normalized.includes("@tanstack/react-query")) {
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

