# Analytics (Sprint 2)

GA4 is wired but **off** until `GA4_ID` in `src/data/site.js` is set. When on,
it loads **only after the visitor clicks Accept** in the consent banner. No
request goes to Google Analytics before that; `tests/e2e/analytics.spec.js`
enforces this.

| Piece | Where |
|---|---|
| Switches | `src/data/site.js`: `GA4_ID`, `GSC_VERIFICATION` |
| Consent-gated loader + `track()` | `src/utils/analytics.js` |
| Learning events | `src/clientModules/analytics.js` (registered in `docusaurus.config.js` → `clientModules`) |
| Load on Accept | `src/components/ConsentBanner` → `loadAnalytics()` |
| Consent Mode v2 defaults | inline `headTags` script in `docusaurus.config.js` (unchanged) |

## 1. One-time setup (owner)

1. **GA4:** analytics.google.com → Admin → Create property "docssheet" →
   Web data stream `https://docssheet.com`. Copy the measurement ID (`G-…`).
   - Keep **Enhanced measurement** on (default). Its *Page changes based on
     browser history events* option is what records page views as people
     move between pages without a full reload, and *Outbound clicks* /
     *Site search* (`q` parameter) come from it too.
   - Admin → Data retention → 14 months.
   - Admin → Data collection → leave **Google signals off** (the code also
     sends `allow_google_signals: false`).
2. **Search Console:** search.google.com/search-console → Add property →
   **Domain** `docssheet.com` → add the DNS TXT record at your DNS provider.
   (Alternative: URL-prefix property + HTML tag → put the token in
   `GSC_VERIFICATION`.) Then Sitemaps → submit `https://docssheet.com/sitemap.xml`.
3. Link Search Console to GA4: GA4 Admin → Product links → Search Console.

## 2. Activation PR (one PR)

- [ ] `GA4_ID = 'G-…'` in `src/data/site.js`
- [ ] `src/pages/cookie-policy.md`: replace *"This site does not currently use
      Google Analytics or any other cookie-based analytics."* with:

      > **Google Analytics 4 (only if you accept).** If you accept in the
      > consent banner, Google Analytics sets first-party cookies (`_ga`,
      > `_ga_<ID>`, up to 2 years) to count visits and measure how guides and
      > cheat sheets are used. Google signals and ad personalisation are off.
      > If you reject or haven't chosen, the Analytics script is not loaded.
      > See [How Google uses information from sites](https://policies.google.com/technologies/partner-sites).

- [ ] `src/pages/privacy.md` → *Analytics* bullet: add the same GA4 paragraph
      (what is collected: pages, referrer, approximate location, device/browser,
      the events below; retention 14 months; opt out by rejecting or via the
      [GA opt-out add-on](https://tools.google.com/dlpage/gaoptout)).
- [ ] After deploy: GA4 → Reports → Realtime, accept on docssheet.com in a
      private window, confirm your visit appears.

## 3. Custom events

All are no-ops unless GA4 is on **and** the visitor accepted.

| Event | When | Parameters |
|---|---|---|
| `content_read` | reader scrolls to ≥90% of a guide or cheat sheet (once per page view) | `content_type` (`guide`/`cheatsheet`), `page_path`, `engaged_seconds` |
| `open_full_guide` | click from a cheat sheet to a guide | `from_sheet`, `to_guide` |
| `open_cheatsheet` | click from a guide to a cheat sheet | `from_guide`, `to_sheet` |
| `learning_progress` | a topic is marked In Progress / Known / cleared (Learn pages) | `topic_id`, `status` |

Page views, outbound clicks, site search and scroll are GA4 enhanced
measurement. To report on parameters, register them in GA4 → Admin → Custom
definitions (event-scoped): `content_type`, `page_path`, `engaged_seconds`,
`topic_id`, `status`.

**Conversions (Key events):** mark `content_read` and `open_full_guide` as key
events: they are the "someone actually learned something" signals.

## 4. UTM conventions

GA4 reads UTM parameters automatically; consistency is what matters. Lower
case, hyphens, no spaces.

| Param | Values |
|---|---|
| `utm_source` | `linkedin`, `twitter`, `reddit`, `newsletter`, `github`, `portfolio` |
| `utm_medium` | `social`, `email`, `referral`, `community` |
| `utm_campaign` | `<yyyy-mm>-<topic>` e.g. `2026-12-playwright-cheatsheet` |
| `utm_content` | optional variant, e.g. `post-a`, `carousel` |

Example:
`https://docssheet.com/cheatsheets/playwright?utm_source=linkedin&utm_medium=social&utm_campaign=2026-12-playwright-cheatsheet`

Never tag internal links (it starts a new session and breaks attribution).

## 5. Later in Sprint 2

- Weekly analytics summary: a scheduled GitHub Action (free tier) using the
  GA4 Data API + Search Console API through a service account with read-only
  access, opening a report PR or issue. Needs the property + GSC access first.
- Content performance inventory: per-page views, `content_read` rate, search
  clicks/impressions → feeds the AI Content Creator agent (Sprint 4).
