/**
 * Non-destructive snippet: merge this VitePWA(...) plugin call into your EXISTING vite.config.js.
 * Install first: npm install -D vite-plugin-pwa workbox-window
 */
import { VitePWA } from "vite-plugin-pwa";

export const mindBridgePwaPlugin = VitePWA({
  registerType: "autoUpdate",
  injectRegister: "auto",
  manifest: false,
  includeAssets: [
    "manifest.webmanifest",
    "icons/icon-192.png",
    "icons/icon-512.png",
    "icons/icon-maskable-512.png",
    "icons/apple-touch-icon.png",
    "audio/*.opus"
  ],
  workbox: {
    globPatterns: ["**/*.{js,css,html,ico,png,svg,json,webmanifest,opus}"],
    navigateFallback: "/index.html",
    navigateFallbackDenylist: [/^\/api\//],
    runtimeCaching: [
      {
        urlPattern: ({ url }) => url.pathname.startsWith("/audio/"),
        handler: "CacheFirst",
        options: {
          cacheName: "mindbridge-regional-audio-v1",
          expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 90 },
          rangeRequests: true
        }
      },
      {
        urlPattern: ({ url }) => url.pathname.startsWith("/api/"),
        handler: "NetworkOnly"
      }
    ]
  }
});
