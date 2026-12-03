// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// Statischer Output: hostbar als reiner Container (nginx) oder auf jedem CDN.
export default defineConfig({
  site: 'https://www.bansin.com',
  output: 'static',
  // Links im Viewport werden vorab geladen -> View Transitions fühlen sich sofort an.
  prefetch: { prefetchAll: true, defaultStrategy: 'viewport' },
  server: {
    // ngrok-Tunnel (npm run tunnel) für Tests auf echten Geräten.
    // Bewusst nur ngrok-Subdomains statt `true`: Vite blockt fremde Hosts zum Schutz vor DNS-Rebinding.
    allowedHosts: ['.ngrok-free.app', '.ngrok-free.dev', '.ngrok.app', '.ngrok.dev', '.ngrok.io'],
  },
  vite: {
    plugins: [tailwindcss()],
    build: {
      // three.js ist bewusst ein eigener, lazy geladener Chunk (> 500 kB unminified).
      chunkSizeWarningLimit: 800,
    },
  },
});
