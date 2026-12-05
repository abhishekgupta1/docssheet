#!/usr/bin/env node
/**
 * Link check over the built site: `npm run linkcheck` (after `npm run build`).
 *
 * Seeds the crawl with every URL in build/sitemap.xml (the root page is only a
 * redirect, so crawling from `/` alone finds nothing) and serves ./build with
 * `docusaurus serve`, which resolves URLs like GitHub Pages does
 * (`/cheatsheets` → cheatsheets.html even though cheatsheets/ also exists —
 * linkinator's built-in server gets that case wrong).
 *
 *   default      internal links only — fails on any broken one (PR gate)
 *   --external   also checks off-site links (weekly job; flaky by nature)
 *
 * This catches raw-HTML links (<a href>) inside Markdown, which the build's
 * onBrokenLinks check does not see.
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';
import {LinkChecker} from 'linkinator';

const SITE = 'https://docssheet.com';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BUILD = path.join(ROOT, 'build');
const EXTERNAL = process.argv.includes('--external');
const PORT = Number(process.env.LINKCHECK_PORT || 3210);
const BASE = `http://localhost:${PORT}`;

const sitemap = path.join(BUILD, 'sitemap.xml');
if (!fs.existsSync(sitemap)) {
  console.error('linkcheck: build/sitemap.xml not found — run `npm run build` first.');
  process.exit(2);
}

// Sitemap URLs → the same paths on the local server.
const seeds = [...fs.readFileSync(sitemap, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(
  (m) => BASE + m[1].trim().slice(SITE.length),
);

const server = spawn('npx', ['docusaurus', 'serve', '--port', String(PORT), '--no-open'], {
  cwd: ROOT,
  stdio: 'ignore',
  detached: true,
});
const stopServer = () => {
  try {
    process.kill(-server.pid);
  } catch (e) {}
};
process.on('exit', stopServer);
for (let i = 0; ; i++) {
  try {
    if ((await fetch(`${BASE}/docs/intro`)).ok) break;
  } catch (e) {}
  if (i > 60) {
    console.error(`linkcheck: server on ${BASE} did not start`);
    process.exit(2);
  }
  await new Promise((r) => setTimeout(r, 1000));
}

// Hosts that reject automated requests outright; checking them only adds noise.
const NOISY = /(linkedin\.com|twitter\.com|x\.com|medium\.com|udemy\.com|reddit\.com)/;

const checker = new LinkChecker();
const broken = [];
let total = 0;
checker.on('link', (r) => {
  total++;
  // 429 = the remote site rate-limited us, not a dead link.
  if (r.state === 'BROKEN' && r.status !== 429) broken.push(r);
});

await checker.check({
  path: seeds,
  recurse: true,
  concurrency: EXTERNAL ? 25 : 100,
  timeout: 20_000,
  retry: EXTERNAL,
  linksToSkip: async (link) => {
    if (/^(mailto|tel|data|javascript):/.test(link)) return true;
    if (link.startsWith(BASE)) return false;
    return !EXTERNAL || NOISY.test(link);
  },
});

const strip = (u) => u.replace(BASE, '');
for (const b of broken) {
  console.log(`BROKEN ${b.status ?? '---'} ${strip(b.url)}  ← ${strip(b.parent ?? '?')}`);
}
console.log(
  `\nlinkcheck${EXTERNAL ? ' (with external)' : ''}: ${seeds.length} seed pages, ${total} links checked, ${broken.length} broken`,
);
stopServer();
process.exit(broken.length ? 1 : 0);
