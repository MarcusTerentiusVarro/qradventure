import react from "@vitejs/plugin-react";
import path from "node:path";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";
import { syncAdventuresOnChange } from "./vite/syncAdventuresOnChange";

export default defineConfig({
  plugins: [
    react(),
    syncAdventuresOnChange(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["manifest.webmanifest"],
      manifest: {
        name: "QR kaland",
        short_name: "QR kaland",
        start_url: "/",
        display: "standalone",
        background_color: "#e6d9bc",
        theme_color: "#7a221c",
        description: "QR kód alapú kalandjáték",
        lang: "hu",
      },
      workbox: {
        navigateFallback: "index.html",
        globPatterns: ["**/*.{js,css,html,ico,svg,webmanifest,yaml,png,jpg,jpeg,webp,gif}"],
        runtimeCaching: [
          {
            urlPattern: /\/adventures\/.+\/adventure\.yaml$/i,
            handler: "NetworkFirst",
            options: {
              cacheName: "adventure-packages",
              networkTimeoutSeconds: 8,
              expiration: {
                maxEntries: 16,
                maxAgeSeconds: 60 * 60 * 24 * 7,
              },
            },
          },
          {
            urlPattern: /\/adventures\/.+\.(?:svg|png|jpe?g|webp|gif)$/i,
            handler: "CacheFirst",
            options: {
              cacheName: "adventure-images",
              expiration: {
                maxEntries: 256,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
            },
          },
        ],
      },
      devOptions: {
        enabled: false,
      },
    }),
  ],
  resolve: {
    alias: {
      "@qr-adventure/engine": path.resolve(
        __dirname,
        "../../packages/engine/src/index.ts",
      ),
    },
  },
  server: {
    host: true,
    port: 5173,
  },
});