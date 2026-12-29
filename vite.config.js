import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const pages = ['index', 'about', 'music', 'production', 'listen', 'writing', 'code', 'marxism', 'socials'];

// Where the site is published: link previews need full addresses.
const site = 'https://devolskii.github.io/';

// Adds the tab icon and the link preview to every page, from its own title and description.
const headTags = {
  name: 'head-tags',
  transformIndexHtml(html, { path }) {
    const title = html.match(/<title>(.*?)<\/title>/)[1];
    const description = html.match(/<meta name="description" content="(.*?)">/)[1];
    const url = site + path.replace(/^\/(index\.html)?/, '');
    const link = (attrs) => ({ tag: 'link', attrs, injectTo: 'head' });
    const meta = (attrs) => ({ tag: 'meta', attrs, injectTo: 'head' });
    const og = (property, content) => meta({ property: `og:${property}`, content });
    return [
      link({ rel: 'icon', href: './favicon.png', sizes: '48x48', type: 'image/png' }),
      link({ rel: 'icon', href: './favicon.svg', sizes: 'any', type: 'image/svg+xml' }),
      link({ rel: 'apple-touch-icon', href: './apple-touch-icon.png' }),
      og('type', 'website'),
      og('site_name', 'devolskii'),
      og('title', title),
      og('description', description),
      og('url', url),
      og('image', `${site}preview.jpg`),
      og('image:type', 'image/jpeg'),
      og('image:width', '1200'),
      og('image:height', '630'),
      og('image:alt', 'Black and white manga drawing of devolskii at a workshop desk'),
      meta({ name: 'twitter:card', content: 'summary_large_image' }),
    ];
  },
};

export default defineConfig({
  plugins: [react(), headTags],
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
