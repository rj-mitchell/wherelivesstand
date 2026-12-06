import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { measureTag } from './src/config.ts';

// The Where They Stand family kit, synced into public/family/ by the charity's kit/sync.mjs (see
// docs/DESIGN.md). Its head.html and publisher.html (who publishes the site, for search engines) go into every
// page's <head>; the endorsement, the phase tag, the footer shelf and the footer's links are handed to the app as strings by the
// virtual module "virtual:family".
const family = (name: string) => readFileSync(new URL(`./public/family/${name}`, import.meta.url), 'utf8');

// The blocks of the privacy notice that every family site shares, worded once in the kit and synced into
// src/family-privacy/ by sync.mjs --privacy (kit 2.9.0; docs/DECISIONS.md, 36). That folder is source: nothing
// serves it. The app gets, as "virtual:privacy", only the set its notice shows: the plain set as the site ships,
// the measurement set while measurement is on (src/config.ts, ADS). So a build with measurement off holds none of
// the draft's words from the kit, "charity number NNNNNNN" among them.
interface PrivacyBlock {
  heading?: string;
  id?: string;
  paragraphs: string[];
}
type PrivacySet = Record<string, PrivacyBlock | undefined>;
const PRIVACY_BLOCKS = ['controller', 'cloudflare', 'outsideUk', 'rights', 'complaints'];

function privacyBlocks(): PrivacySet {
  const kit = JSON.parse(readFileSync(new URL('./src/family-privacy/privacy.json', import.meta.url), 'utf8')) as { plain?: PrivacySet; measurement?: PrivacySet };
  const measured = measureTag() !== '';
  const set = (measured ? kit.measurement : kit.plain) ?? {};
  for (const name of measured ? [...PRIVACY_BLOCKS, 'measurement'] : PRIVACY_BLOCKS) {
    const block = set[name];
    if (!block || !Array.isArray(block.paragraphs) || !block.paragraphs.length) {
      throw new Error(`src/family-privacy/privacy.json has no "${name}" block for the ${measured ? 'measurement' : 'plain'} notice: sync the family kit (docs/DESIGN.md)`);
    }
  }
  return set;
}

function familyKit(): Plugin {
  const modules = new Map<string, () => string>([
    ['virtual:family', () => ['endorsement', 'phase', 'shelf', 'footer'].map(part => `export const ${part} = ${JSON.stringify(family(`${part}.html`))};`).join('\n')],
    ['virtual:privacy', () => `export const blocks = ${JSON.stringify(privacyBlocks())};`],
  ]);
  return {
    name: 'family-kit',
    resolveId: source => (modules.has(source) ? `\0${source}` : null),
    load: source => (source.startsWith('\0') ? (modules.get(source.slice(1))?.() ?? null) : null),
    transformIndexHtml: html =>
      html.replace('<!-- family:head -->', family('head.html').trim()).replace('<!-- family:publisher -->', family('publisher.html').trim()),
  };
}

// The build itself, for the Status page (src/config.ts, BUILT): the day it ran and the commit it was built from.
// Cloudflare's build names the commit in WORKERS_CI_COMMIT_SHA; elsewhere git does, where there is a repository.
function commit(): string {
  if (process.env.WORKERS_CI_COMMIT_SHA) return process.env.WORKERS_CI_COMMIT_SHA;
  try {
    return execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return '';
  }
}
const sha = commit();
const BUILT = { date: new Date().toISOString().slice(0, 10), commit: /^[0-9a-f]{40}$/.test(sha) ? sha : '' };

export default defineConfig(({ isSsrBuild }) => ({
  define: { __BUILT__: JSON.stringify(BUILT) },
  // Absolute asset paths: pages such as /country/NOR must still find /assets/.
  base: '/',
  plugins: [react(), tailwindcss(), familyKit()],
  server: { port: 3000 },
  // `vite build --ssr src/prerender.tsx` builds the static HTML renderer for scripts/postbuild.mjs into dist-ssr/,
  // outside dist/ so that it is not deployed
  build: isSsrBuild ? { outDir: 'dist-ssr', copyPublicDir: false } : {},
}));
