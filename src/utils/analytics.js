/**
 * Consent-gated Google Analytics 4.
 *
 * Nothing here talks to Google until BOTH are true:
 *   1. GA4_ID in src/data/site.js is a real `G-…` ID, and
 *   2. the visitor has accepted in the ConsentBanner (or CONSENT_REQUIRED is
 *      false because a Google-certified CMP manages consent instead; Consent
 *      Mode v2 then governs what GA may store).
 *
 * The `gtag` shim and the Consent Mode defaults come from the inline headTags
 * script in docusaurus.config.js, which runs before this code. Page views:
 * `config` sends the first one; later client-side navigations are picked up by
 * GA4 enhanced measurement ("page changes based on browser history events",
 * on by default), so this file never sends page_view itself.
 */
import {GA4_ID, CONSENT_KEY, CONSENT_REQUIRED} from '@site/src/data/site';

export const GA4_ON = /^G-[A-Z0-9]{4,}$/.test(GA4_ID);

let loaded = false;

export function hasAnalyticsConsent() {
  if (!CONSENT_REQUIRED) return true;
  try {
    return window.localStorage.getItem(CONSENT_KEY) === 'accepted';
  } catch {
    return false;
  }
}

/** Load gtag.js once, if switched on and consented. Returns true if GA is live. */
export function loadAnalytics() {
  if (loaded) return true;
  if (!GA4_ON || typeof window === 'undefined' || typeof window.gtag !== 'function') return false;
  if (!hasAnalyticsConsent()) return false;
  loaded = true;
  window.gtag('js', new Date());
  window.gtag('config', GA4_ID, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`;
  document.head.appendChild(s);
  return true;
}

/** Send a GA4 event. No-op unless GA is loaded (switched on + consented). */
export function track(name, params = {}) {
  if (!loaded) return;
  try {
    window.gtag('event', name, params);
  } catch {
    /* never let analytics break the page */
  }
}
