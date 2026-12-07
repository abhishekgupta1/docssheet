#!/usr/bin/env node
/**
 * Post-build checks on ./build (run after `npm run build`):
 * `npm run check:build`.
 *
 *   sitemap      sitemap.xml exists, every <loc> is on SITE, unique, and
 *                resolves to a built HTML file
 *   robots       robots.txt points at the sitemap
 *   static       CNAME and ads.txt made it into the build
 *   canonical    every HTML page has one absolute canonical URL on SITE
 *   json-ld      every <script type="application/ld+json"> parses and has @context
 *   description  every docs / cheat-sheet page has a meta description (warning)
 *
 * Internal broken links are already caught by the build (onBrokenLinks: 'throw')
 * and by `npm run linkcheck`.
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const SITE = 'https://docssheet.com';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BUILD = path.join(ROOT, 'build');

const errors = [];
const warnings = [];
const err = (where, rule, msg) => errors.push(`${where}: [${rule}] ${msg}`);
const warn = (where, rule, msg) => warnings.push(`${where}: [${rule}] ${msg}`);

if (!fs.existsSync(BUILD)) {
  console.error('check-build: ./build not found — run `npm run build` first.');
  process.exit(2);
}

function walk(dir) {
  return fs.readdirSync(dir, {withFileTypes: true}).flatMap((d) => {
    const p = path.join(dir, d.name);
    return d.isDirectory() ? walk(p) : [p];
  });
}

/** URL path → built HTML file (trailingSlash: false emits foo.html). */
function htmlFor(urlPath) {
  const clean = decodeURIComponent(urlPath).replace(/\/$/, '');
  const candidates = clean === '' ? ['index.html'] : [`${clean}.html`, `${clean}/index.html`];
  return candidates.map((c) => path.join(BUILD, c)).find((f) => fs.existsSync(f));
}

// --- sitemap --------------------------------------------------------------
const sitemapFile = path.join(BUILD, 'sitemap.xml');
let sitemapCount = 0;
if (!fs.existsSync(sitemapFile)) {
  err('sitemap.xml', 'sitemap', 'missing');
} else {
  const locs = [...fs.readFileSync(sitemapFile, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
  sitemapCount = locs.length;
  if (!locs.length) err('sitemap.xml', 'sitemap', 'no <loc> entries');
  const seen = new Set();
  for (const loc of locs) {
    if (seen.has(loc)) err('sitemap.xml', 'sitemap', `duplicate ${loc}`);
    seen.add(loc);
    if (!loc.startsWith(`${SITE}/`) && loc !== SITE) {
      err('sitemap.xml', 'sitemap', `${loc} is not on ${SITE}`);
      continue;
    }
    if (!htmlFor(loc.slice(SITE.length))) err('sitemap.xml', 'sitemap', `${loc} has no built page`);
  }
}

// --- robots / static files -----------------------------------------------
const robots = path.join(BUILD, 'robots.txt');
if (!fs.existsSync(robots) || !fs.readFileSync(robots, 'utf8').includes(`${SITE}/sitemap.xml`)) {
  err('robots.txt', 'robots', `missing or does not reference ${SITE}/sitemap.xml`);
}
for (const f of ['CNAME', 'ads.txt']) {
  if (!fs.existsSync(path.join(BUILD, f))) err(f, 'static', 'missing from build');
}

// --- per-page HTML --------------------------------------------------------
const pages = walk(BUILD).filter((f) => f.endsWith('.html'));
let jsonLdCount = 0;
for (const file of pages) {
  const rel = path.relative(BUILD, file);
  // Docusaurus emits a 404 page and search-local helper pages without canonicals.
  if (rel === '404.html' || rel.startsWith('search')) continue;
  const html = fs.readFileSync(file, 'utf8');

  // Redirect stubs (meta refresh) — the root `/` → /docs/intro is one.
  const isRedirect = /http-equiv=["']?refresh/i.test(html);

  // Attribute values may be quoted or not: the Docusaurus Faster (Rspack)
  // HTML minifier drops quotes where HTML allows it.
  const canon = [...html.matchAll(/<link[^>]+rel=["']?canonical["'\s>][^>]*>/g)].map((m) => {
    const h = m[0].match(/href=(?:"([^"]+)"|'([^']+)'|([^\s"'>]+))/) || [];
    return h[1] || h[2] || h[3];
  });
  if (!isRedirect) {
    if (canon.length !== 1) err(rel, 'canonical', `expected 1 canonical link, found ${canon.length}`);
    else if (canon[0] !== SITE && !canon[0].startsWith(`${SITE}/`)) {
      err(rel, 'canonical', `canonical ${canon[0]} is not on ${SITE}`);
    }
  }

  for (const m of html.matchAll(/<script[^>]+type=["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script>/g)) {
    jsonLdCount++;
    try {
      const data = JSON.parse(m[1]);
      const items = Array.isArray(data) ? data : [data];
      if (items.some((d) => !d['@context'])) err(rel, 'json-ld', 'block missing @context');
    } catch (e) {
      err(rel, 'json-ld', `invalid JSON: ${e.message}`);
    }
  }

  // Exactly one og:image (a second one means a postBuild rewrite missed the
  // tag Docusaurus emitted, and crawlers may pick the wrong image).
  const ogImages = (html.match(/<meta[^>]+property=["']?og:image["'\s\/>]/g) || []).length;
  if (!isRedirect && ogImages > 1) err(rel, 'og-image', `expected 1 og:image, found ${ogImages}`);

  if (/^(docs|cheatsheets)\//.test(rel) && !/\/tags(\/|\.html$)/.test(rel) && !/<meta[^>]+name=["']?description["'\s][^>]*content=(?:"[^"]+"|'[^']+'|[^\s"'>]+)/.test(html)) {
    warn(rel, 'description', 'no meta description');
  }
}

for (const w of warnings) console.log(`warn  ${w}`);
for (const e of errors) console.log(`ERROR ${e}`);
console.log(
  `\ncheck-build: ${pages.length} pages, ${sitemapCount} sitemap URLs, ${jsonLdCount} JSON-LD blocks, ` +
    `${errors.length} error(s), ${warnings.length} warning(s)`,
);
process.exit(errors.length ? 1 : 0);
