// The browser test for measurement, on this site with its switch on in a test build (the charity's
// family/MEASUREMENT.md, "Tests"; docs/DECISIONS.md, 35). CI's "measurement" job runs it; so can a maintainer:
//
//   node scripts/measure-ci.mjs            (after npm ci; needs Chromium: `npx playwright install chromium`)
//   CHROME_PATH=/usr/bin/google-chrome node scripts/measure-ci.mjs     to use an installed Chrome instead
//
// The switch is a line of src/config.ts (ADS), so the test build is made from a copy of the source in a temporary
// folder: there the switch is turned on with a made-up tag and the measurement version of the privacy notice is
// finished (the build refuses it while it says NNNNNNN or "(draft"): its date in the copy's source, and the charity
// number in the copy's family kit blocks (src/family-privacy/privacy.json), which only a test build may touch.
// Nothing in this folder is changed. The copy is
// built with `npm run build`. Its privacy notice must be the measurement version, with each of the kit's six blocks
// once, in the notice's order (scripts/notice.mjs; docs/DECISIONS.md, 36). Then the copy is
// served as Cloudflare serves it, with the headers in its dist/_headers (so the content
// security policy is the measured one), and scripts/measure-check.mjs is run against two pages: nothing goes to
// Google before "Accept", the two buttons look the same, "Reject" stores only the choice, and withdrawing deletes
// Google's cookies. The test answers every request to Google itself, so nothing leaves this computer.
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { checkMeasurement, report } from './measure-check.mjs';
import { NOTICE, kitNotice, noticeProblems } from './notice.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const copy = mkdtempSync(join(tmpdir(), 'wls-measure-'));
const LEFT_OUT = new Set(['node_modules', 'dist', '.git', '.wrangler']);

function change(file, from, to) {
  const before = readFileSync(join(copy, file), 'utf8');
  const after = before.replace(from, to);
  if (after === before) throw new Error(`measure-ci: ${file} no longer has what this script changes for the test build (${from})`);
  writeFileSync(join(copy, file), after);
}

let failed = 1;
let server;
let browser;
try {
  cpSync(root, copy, { recursive: true, filter: src => !LEFT_OUT.has(src.slice(root.length).split(/[/\\]/)[0]) });
  symlinkSync(join(root, 'node_modules'), join(copy, 'node_modules'), 'dir');
  change('src/config.ts', "{ measurement: false, tag: '' }", "{ measurement: true, tag: 'AW-123456789' }");
  change('src/pages/StandardPages.tsx', / \(draft, for when measurement is turned on\)/, '');
  change('src/family-privacy/privacy.json', /NNNNNNN/g, '1234567');
  execFileSync('npm', ['run', 'build'], { cwd: copy, stdio: ['ignore', 'ignore', 'inherit'] });
  const dist = join(copy, 'dist');

  // the headers for every page, from dist/_headers (its "/*" block), as scripts/a11y.mjs reads them
  const headers = {};
  let inAll = false;
  for (const line of readFileSync(join(dist, '_headers'), 'utf8').split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    if (!/^\s/.test(line)) inAll = line.trim() === '/*';
    else if (inAll) headers[line.slice(0, line.indexOf(':')).trim()] = line.slice(line.indexOf(':') + 1).trim();
  }
  delete headers['Strict-Transport-Security']; // this server is plain HTTP, on this computer only
  if (!/googletagmanager/.test(headers['Content-Security-Policy'] ?? '')) throw new Error('measure-ci: the test build’s policy has no host for the Google tag: is the switch on?');
  const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
    '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.xml': 'application/xml',
    '.txt': 'text/plain', '.webmanifest': 'application/manifest+json' };
  const find = pathname => {
    const file = join(dist, normalize(decodeURIComponent(pathname)).replace(/^(\.\.[/\\])+/, ''));
    if (!file.startsWith(dist)) return null;
    return [file, `${file}.html`, join(file, 'index.html')].find(f => existsSync(f) && statSync(f).isFile()) ?? null;
  };
  server = createServer((req, res) => {
    const file = find(new URL(req.url, 'http://localhost').pathname);
    res.writeHead(file ? 200 : 404, { ...headers, 'Content-Type': TYPES[extname(file ?? '.html')] ?? 'application/octet-stream' });
    res.end(readFileSync(file ?? join(dist, '404.html')));
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const origin = `http://127.0.0.1:${server.address().port}`;

  browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
  failed = 0;

  // The notice as built with measurement on: the kit's blocks for the measurement version, with the made-up charity
  // number the copy's privacy.json was given put into the kit's HTML too, so the two say the same
  const kit = kitNotice('measurement', pathToFileURL(`${join(copy, 'src/family-privacy')}/`));
  for (const name of Object.keys(kit.html)) kit.html[name] = kit.html[name].replace(/NNNNNNN/g, '1234567');
  const noticeWrong = noticeProblems(readFileSync(join(dist, 'privacy.html'), 'utf8'), NOTICE.measurement, kit);
  if (!/charity number 1234567\)/.test(readFileSync(join(dist, 'privacy.html'), 'utf8'))) noticeWrong.push('the notice does not give the charity number');
  console.log(noticeWrong.length
    ? `The test build's privacy notice is not the measurement version with each of the family kit's blocks once:\n${noticeWrong.map(p => `  - ${p}`).join('\n')}\n`
    : 'The test build’s privacy notice is the measurement version, with each of the family kit’s six blocks once.\n');
  failed += noticeWrong.length ? 1 : 0;

  for (const path of ['/privacy', '/about']) {
    const outcome = report(await checkMeasurement(browser, `${origin}${path}`), `the test build's ${path}`);
    console.log(`${outcome.text}\n`);
    failed += outcome.failed;
  }
} finally {
  await browser?.close();
  server?.close();
  rmSync(copy, { recursive: true, force: true });
}
process.exit(failed ? 1 : 0);
