import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'icons.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Legal Aid Platform',
        short_name: 'Legal Aid',
        description: 'Free multilingual legal help for citizens of India',
        theme_color: '#1e3a8a',
        background_color: '#1e3a8a',
        display: 'standalone',
        start_url: '/login',
        icons: [
          {
            src: '/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: '/icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // Precache the full app shell (JS/CSS/HTML/icons) so the page can
        // still load with no signal at all -- not just the API calls below.
        globPatterns: ['**/*.{js,css,html,svg,png,ico}'],
        runtimeCaching: [
          {
            // Resource-matching-service: org/helpline/action-step matches.
            urlPattern: ({ url }) =>
              url.origin === 'http://localhost:8084' &&
              url.pathname.startsWith('/api/resources'),
            handler: 'NetworkFirst',
            options: {
              cacheName: 'resource-matches',
              networkTimeoutSeconds: 4,
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 60 * 60 * 24 * 7, // 1 week
              },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            // Case-tracking-service: "My Cases" list/detail reads.
            urlPattern: ({ url }) =>
              url.origin === 'http://localhost:8085' &&
              url.pathname.startsWith('/api/cases'),
            handler: 'NetworkFirst',
            options: {
              cacheName: 'cases',
              networkTimeoutSeconds: 4,
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 60 * 60 * 24 * 7, // 1 week
              },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
})
