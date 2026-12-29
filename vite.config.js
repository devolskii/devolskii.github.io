import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const pages = ['index', 'about', 'music', 'production', 'listen', 'writing', 'code', 'marxism', 'socials'];

export default defineConfig({
  plugins: [react()],
  // Relative URLs work at a domain root and under a GitHub Pages /repo/ path.
  base: './',
  // Real pages, no router: unknown URLs should 404 in dev, as on GitHub Pages.
  appType: 'mpa',
  build: {
    // Keep bundles apart from the artwork, which is served from /assets.
    assetsDir: 'bundle',
    rolldownOptions: {
      input: Object.fromEntries(
        pages.map((p) => [p, new URL(`${p}.html`, import.meta.url).pathname]),
      ),
    },
  },
});
