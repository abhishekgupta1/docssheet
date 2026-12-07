/**
 * Learning-engagement events for GA4. Registered in docusaurus.config.js
 * `clientModules`. Every event goes through track(), which is a no-op until
 * GA4 is switched on AND the visitor has consented (src/utils/analytics.js).
 *
 * Events (documented in Plan/ANALYTICS.md):
 *   content_read       reader reached ~90% of a guide / cheat sheet
 *   open_full_guide    cheat sheet → guide link click
 *   open_cheatsheet    guide → cheat sheet link click
 *   learning_progress  a topic was marked In Progress / Known / cleared
 */
import ExecutionEnvironment from '@docusaurus/ExecutionEnvironment';
import {GA4_ON, loadAnalytics, track} from '@site/src/utils/analytics';
import {getAllProgress} from '@site/src/utils/progress';

const READ_THRESHOLD = 0.9;

function contentType(pathname) {
  if (pathname.startsWith('/cheatsheets/') && pathname !== '/cheatsheets/intro') return 'cheatsheet';
  if (pathname.startsWith('/docs/') && !pathname.startsWith('/docs/category/') && !pathname.startsWith('/docs/tags')) {
    return 'guide';
  }
  return null;
}

let readPath = null;
let readSent = false;
let readStart = 0;

function startReadTracking(pathname) {
  readPath = contentType(pathname) ? pathname : null;
  readSent = false;
  readStart = Date.now();
}

function onScroll() {
  if (!readPath || readSent) return;
  const doc = document.documentElement;
  const scrollable = doc.scrollHeight - window.innerHeight;
  const ratio = scrollable <= 0 ? 1 : (window.scrollY + window.innerHeight) / doc.scrollHeight;
  if (ratio < READ_THRESHOLD) return;
  readSent = true;
  track('content_read', {
    content_type: contentType(readPath),
    page_path: readPath,
    engaged_seconds: Math.round((Date.now() - readStart) / 1000),
  });
}

function onClick(e) {
  const a = e.target instanceof Element ? e.target.closest('a[href]') : null;
  if (!a) return;
  const url = new URL(a.href, window.location.href);
  if (url.origin !== window.location.origin) return; // outbound: GA4 enhanced measurement
  const from = contentType(window.location.pathname);
  const to = contentType(url.pathname);
  if (from === 'cheatsheet' && to === 'guide') {
    track('open_full_guide', {from_sheet: window.location.pathname, to_guide: url.pathname});
  } else if (from === 'guide' && to === 'cheatsheet') {
    track('open_cheatsheet', {from_guide: window.location.pathname, to_sheet: url.pathname});
  }
}

let progressSnapshot = {};

function onProgressChanged() {
  const next = getAllProgress();
  for (const id of new Set([...Object.keys(progressSnapshot), ...Object.keys(next)])) {
    if (progressSnapshot[id] !== next[id]) {
      track('learning_progress', {topic_id: id, status: next[id] || 'cleared'});
    }
  }
  progressSnapshot = next;
}

if (ExecutionEnvironment.canUseDOM && GA4_ON) {
  loadAnalytics();
  progressSnapshot = getAllProgress();
  startReadTracking(window.location.pathname);
  window.addEventListener('scroll', onScroll, {passive: true});
  document.addEventListener('click', onClick, {capture: true});
  window.addEventListener('cheatsheet-progress-changed', onProgressChanged);
}

export function onRouteDidUpdate({location, previousLocation}) {
  if (!GA4_ON || !previousLocation || location.pathname === previousLocation.pathname) return;
  startReadTracking(location.pathname);
}
