import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(), 
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'inline', // Registers sw.js inline in index.html during build
      devOptions: {
        enabled: false, // Disabled in dev mode to prevent module loading white screens
      },
      manifest: {
        name: 'AlgoRisk Sentinel',
        short_name: 'AlgoRisk',
        description: 'AI-Powered Supply Chain Risk Monitor on Algorand',
        theme_color: '#090d16',
        background_color: '#090d16',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        scope: '/',
        icons: [
          {
            src: '/logo192.png',
            type: 'image/png',
            sizes: '192x192',
            purpose: 'any maskable'
          },
          {
            src: '/logo512.png',
            type: 'image/png',
            sizes: '512x512',
            purpose: 'any maskable'
          },
          {
            src: '/logo.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable'
          }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg}'], // Cache standard static assets
        navigateFallback: '/index.html', // Fallback for SPA routing offline
        runtimeCaching: [
          {
            urlPattern: /.*/, // Network-first for dynamic content, cache fallback
            handler: 'NetworkFirst',
            options: {
              cacheName: 'algorisk-runtime-cache',
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 86400 * 30, // 30 days
              },
            },
          },
        ],
      }
    })
  ],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true
      },
    },
  },
  define: {
    global: 'globalThis',
  },
})
