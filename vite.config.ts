import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// vite.config.ts is type-checked without @types/node. Only `process.env` is needed here.
declare const process: { env: Record<string, string | undefined> };

/**
 * GitHub Pages project site: https://<user>.github.io/faultline/
 * If you use a custom domain or a <user>.github.io repo, set BASE to '/'
 * and set the `base` value in public/404.html to ''.
 */
const BASE = '/faultline/';

/** Absolute site URL for canonical / Open Graph tags. The Pages workflow sets VITE_SITE_URL. */
const SITE_URL = (process.env.VITE_SITE_URL || 'http://localhost:3000/faultline').replace(/\/+$/, '');

function siteMeta(): Plugin {
  return {
    name: 'faultline-site-meta',
    transformIndexHtml(html) {
      return html.replaceAll('%SITE_URL%', SITE_URL);
    },
  };
}

export default defineConfig({
  base: BASE,
  plugins: [react(), siteMeta()],
});
