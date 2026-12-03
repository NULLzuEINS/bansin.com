// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// Statischer Output: hostbar als reiner Container (nginx) oder auf jedem CDN.
export default defineConfig({
  site: 'https://www.bansin.com',
  output: 'static',
  // Links im Viewport werden vorab geladen -> View Transitions fühlen sich sofort an.
  prefetch: { prefetchAll: true, defaultStrategy: 'viewport' },
  vite: {
    plugins: [tailwindcss()],
    build: {
      // three.js ist bewusst ein eigener, lazy geladener Chunk (> 500 kB unminified).
      chunkSizeWarningLimit: 800,
    },
  },
});
