#!/usr/bin/env node
/**
 * Content linter — structural/metadata checks the Docusaurus build does not do.
 * Runs in CI (.github/workflows/verify.yml) and locally: `npm run lint:content`.
 *
 * Errors fail the run; warnings are printed but don't.
 *
 *   front-matter   every page has a `description` and a `title` (or `# H1`)
 *   wip            no TODO / TBD / FIXME / WIP / lorem ipsum outside code
 *   empty-section  no heading immediately followed by a same-or-higher heading
 *   image          `image:` front-matter points to a file in static/
 *   category       every docs folder holding pages has a _category_.json
 *   tiles          every cheat sheet has a tile in cheatsheets/intro.md
 *   topics         src/data/topics.js hrefs match the cheat sheets exactly
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rel = (p) => path.relative(ROOT, p);

const errors = [];
const warnings = [];
const err = (file, rule, msg) => errors.push(`${rel(file)}: [${rule}] ${msg}`);
const warn = (file, rule, msg) => warnings.push(`${rel(file)}: [${rule}] ${msg}`);

function walk(dir) {
  return fs.readdirSync(dir, {withFileTypes: true}).flatMap((d) => {
    const p = path.join(dir, d.name);
    return d.isDirectory() ? walk(p) : [p];
  });
}

const isPage = (f) => /\.mdx?$/.test(f) && !path.basename(f).startsWith('_');

/** Minimal YAML front-matter reader: top-level `key: value` pairs only. */
function frontMatter(src) {
  const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return {fm: null, bodyStart: 0};
  const fm = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (kv) fm[kv[1]] = kv[2].replace(/^["']|["']$/g, '').trim();
  }
  return {fm, bodyStart: m[0].split('\n').length};
}

/**
 * Body lines with fenced code blocks (``` / ~~~) and inline code stripped, so
 * prose rules don't fire on code. Code lines become CODE (non-empty, so a
 * heading followed by a code block isn't an "empty section").
 */
const CODE = '\u0000';
function proseLines(lines) {
  let fence = null;
  return lines.map((line) => {
    const f = line.match(/^\s*(`{3,}|~{3,})/);
    if (f) {
      if (!fence) fence = f[1][0];
      else if (f[1][0] === fence) fence = null;
      return CODE;
    }
    return fence ? CODE : line.replace(/`[^`]*`/g, '');
  });
}

const WIP = /\b(TODO|TBD|FIXME|WIP)\b|lorem ipsum/;

function lintPage(file) {
  const src = fs.readFileSync(file, 'utf8');
  const {fm, bodyStart} = frontMatter(src);

  if (!fm) {
    err(file, 'front-matter', 'missing front-matter block');
  } else {
    if (!fm.description) err(file, 'front-matter', 'missing `description` (used for SEO meta)');
    if (!fm.title && !/^#\s+\S/m.test(src)) err(file, 'front-matter', 'missing `title` and no `# H1`');
    if (fm.image && /^\//.test(fm.image)) {
      if (!fs.existsSync(path.join(ROOT, 'static', fm.image))) {
        err(file, 'image', `image ${fm.image} not found in static/`);
      }
    }
  }

  const lines = proseLines(src.split(/\r?\n/).slice(bodyStart));
  const headings = [];
  lines.forEach((line, i) => {
    const lineNo = bodyStart + i + 1;
    if (WIP.test(line)) err(file, 'wip', `line ${lineNo}: "${line.trim().slice(0, 80)}"`);
    const h = line.match(/^(#{1,6})\s+\S/);
    if (h) headings.push({level: h[1].length, idx: i, lineNo});
  });

  // Block starters glued to the previous text line get swallowed into that
  // paragraph (Markdown needs a blank line between blocks). This happened
  // when a batch of files lost every blank line; keep it from coming back.
  const BLOCK_START = /^(\*\*(In short|Try it):\*\*|<\/?div\b)/;
  lines.forEach((line, i) => {
    const prev = lines[i - 1];
    if (i > 0 && line !== CODE && prev !== CODE && prev.trim() !== '' && BLOCK_START.test(line)) {
      err(file, 'blank-line', `line ${bodyStart + i + 1}: needs a blank line before "${line.trim().slice(0, 40)}"`);
    }
  });

  // A heading with no content before the next same-or-higher-level heading
  // (or end of file) is an empty section.
  headings.forEach((h, n) => {
    const next = headings[n + 1];
    if (next && next.level > h.level) return; // has sub-sections
    const end = next ? next.idx : lines.length;
    const hasBody = lines.slice(h.idx + 1, end).some((l) => l.trim() !== '');
    if (!hasBody) warn(file, 'empty-section', `line ${h.lineNo}: heading has no content`);
  });
}

// --- per-page checks ------------------------------------------------------
const docsDir = path.join(ROOT, 'docs');
const sheetsDir = path.join(ROOT, 'cheatsheets');
const pages = [...walk(docsDir), ...walk(sheetsDir)].filter(isPage);
pages.forEach(lintPage);

// --- every docs folder with pages has a _category_.json -------------------
// Top-level folders (docs/<track>) are declared explicitly in sidebars.js.
for (const dir of new Set(walk(docsDir).filter(isPage).map((f) => path.dirname(f)))) {
  if (path.dirname(dir) === docsDir || dir === docsDir) continue;
  if (!fs.existsSync(path.join(dir, '_category_.json'))) {
    err(dir, 'category', 'folder has pages but no _category_.json');
  }
}

// --- cheat sheets ↔ intro tiles ↔ topics.js -------------------------------
const sheetIds = fs
  .readdirSync(sheetsDir)
  .filter((f) => isPage(f) && !/^intro\.mdx?$/.test(f))
  .map((f) => f.replace(/\.mdx?$/, ''));

const introFile = path.join(sheetsDir, 'intro.md');
const intro = fs.readFileSync(introFile, 'utf8');
for (const id of sheetIds) {
  const linked = new RegExp(`(\\(|["'/])(/cheatsheets/)?${id}(\\.mdx?)?[)"'#]`).test(intro);
  if (!linked) err(introFile, 'tiles', `no tile/link for cheat sheet "${id}"`);
}

const topicsFile = path.join(ROOT, 'src/data/topics.js');
const topicHrefs = [...fs.readFileSync(topicsFile, 'utf8').matchAll(/href:\s*'\/cheatsheets\/([\w-]+)'/g)].map(
  (m) => m[1],
);
for (const id of topicHrefs) {
  if (!sheetIds.includes(id)) err(topicsFile, 'topics', `"${id}" listed but cheatsheets/${id}.md does not exist`);
}
for (const id of sheetIds) {
  if (!topicHrefs.includes(id)) warn(topicsFile, 'topics', `cheat sheet "${id}" not listed (won't show in Learn pages)`);
}

// --- report ---------------------------------------------------------------
for (const w of warnings) console.log(`warn  ${w}`);
for (const e of errors) console.log(`ERROR ${e}`);
console.log(`\nlint-content: ${pages.length} pages, ${errors.length} error(s), ${warnings.length} warning(s)`);
process.exit(errors.length ? 1 : 0);
