import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { readFileSync } from 'node:fs';

// The Where They Stand family kit, synced into public/family/ by the charity's kit/sync.mjs (see
// docs/DESIGN.md). Its head.html and publisher.html (who publishes the site, for search engines) go into every
// page's <head>; the endorsement, the phase tag, the footer shelf and the footer's links are handed to the app as strings by the
// virtual module "virtual:family".
const family = (name: string) => readFileSync(new URL(`./public/family/${name}`, import.meta.url), 'utf8');

function familyKit(): Plugin {
  const id = 'virtual:family';
  return {
    name: 'family-kit',
    resolveId: source => (source === id ? `\0${id}` : null),
    load(source) {
      if (source !== `\0${id}`) return null;
      return ['endorsement', 'phase', 'shelf', 'footer'].map(part => `export const ${part} = ${JSON.stringify(family(`${part}.html`))};`).join('\n');
    },
    transformIndexHtml: html =>
      html.replace('<!-- family:head -->', family('head.html').trim()).replace('<!-- family:publisher -->', family('publisher.html').trim()),
  };
}

export default defineConfig(({ isSsrBuild }) => ({
  // Absolute asset paths: pages such as /country/NOR must still find /assets/.
  base: '/',
  plugins: [react(), tailwindcss(), familyKit()],
  server: { port: 3000 },
  // `vite build --ssr src/prerender.tsx` builds the static HTML renderer for scripts/postbuild.mjs into dist-ssr/,
  // outside dist/ so that it is not deployed
  build: isSsrBuild ? { outDir: 'dist-ssr', copyPublicDir: false } : {},
}));
