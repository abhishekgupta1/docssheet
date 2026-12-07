# Content & UX audit: consumption-first docssheet

*7 Dec 2026 · repo at `main` 039d731 · live site docssheet.com (Docusaurus 3.10.2)*

**Goal being audited against:** a visitor arrives for one explanation,
understands it without effort, finds the next interesting topic, and comes
back. No required exercises, quizzes or assignments.

**Method.** A script measured every `docs/**` and `cheatsheets/**` page
(166 pages, ~312k words of prose). I took layout measurements with Playwright
against a production build (desktop 1280×720), read openings and endings by
hand, and checked built HTML. **There is no engagement data yet:** GA4 is wired
but off, and Search Console was only just created. Every "impact" judgement
below is editorial, not measured. See §7.

Companion docs: `editorial-quality-guidelines.md` (the standard),
`content-improvement-backlog.md` (ranked work + PR plan).

---

## 1. Headline findings

1. **The content is strong; the packaging is a textbook.** The guides are
   accurate, deep and well cross-linked, but 30 are titled "*X: The Complete
   Guide*". 29 open with the same sentence ("*A single-read, end-to-end
   reference for X: enough to … walk into an … interview*"), and 111 carry a
   "How to use this page" box. Nothing in the first screen tells a curious
   reader why the topic is interesting.
2. **Readers wait 3–4 screens for the first section.** On the Playwright and
   Docker guides the first `##` heading sits at about **2,450–2,560 px**
   (viewport 720 px). Before it: breadcrumb, Mind-map button, H1, boilerplate
   intro, quick-ref button, level badge, a "Learn this in 10 minutes" box, the
   "How to use" tip, prerequisites, a mental-model diagram and a glossary.
3. **The site is built for learning, not reading.** 132 of 166 pages contain
   exercises, "Try it" tasks, milestones or practice sections (32 use
   `<Exercises>`). The sidebar mixes topic tracks with learning constructs
   (*Fundamentals*, *Role Guides*, *Learning Path*: 67 pages). The **Learn**
   menu is roadmap, skills matrix, progress dashboard and "pick your focus".
4. **Discovery is weak.** `/docs/intro` is a bulleted list of categories, with
   no cards, no featured piece and no visuals. Article endings are
   housekeeping, not invitations: the most common last sections are "*One-Line
   Summary*" (31), "*Words you'll meet*" (13), "*Final project*" (10) and
   "*Skills Checklist*" (7). Only 20 of 124 docs pages end with "What's next" /
   "See also" / "Where to go next". Prev/next is sidebar order, not related reading.
5. **Visuals exist but are rare.** 43 pages have a hand-made "Mental model"
   SVG (a real asset worth extending). 80 docs pages have no diagram or image
   at all, and only one page uses Mermaid.
6. **Overlap dilutes both readers and search.** Java is covered by **14 pages**
   across four sections (SDET guide, 3 Fundamentals, 4 Learning-path,
   6 Role-guide), totalling about 22k words; Python looks similar. A reader
   can't tell which to open, and the pages compete for the same queries.
7. **Orphans.** 22 pages have **no inbound content link** (reachable only from
   the sidebar): all 14 *QA Services Delivery* pages, 7 *Incident Response*
   sub-pages and `cheatsheets/using-claude`.
8. **A structural blocker for any rewrite:** `scripts/sync-from-parent.mjs`
   **overwrites every `docs/**` and `cheatsheets/**` file** from the portfolio
   repo. Any page we improve here will be reverted by the next sync. See §6.

## 2. Content inventory

| Section | Pages | Prose words | Notes |
|---|---:|---:|---|
| SDET Skills | 27 | 70.7k | 13 tool guides + landscape (17.2k words, ~75 min) + 14 QA-services pages |
| SRE Skills | 23 | 70.8k | 13 guides + 10 incident-response pages |
| SDE Skills | 4 | 20.3k | Python, Git, Docker, Clean Architecture |
| AI Skills | 2 | 4.1k | Claude, Kiro (MCP and AI-workflows guides sit under SRE) |
| Fundamentals | 24 | 31.2k | quick refs + "best practices" per language/QA discipline |
| Learning Path | 29 | 39.0k | roadmaps, syllabi, milestones, mini-projects |
| Role Guides | 14 | 21.8k | Python/Java × SDET/SRE/SDE (basic + advanced) |
| Cheat sheets | 42 | ~55k | 14 long "learner-style" (>1,500 words, "In short / Example / Try it"), 25 compact (<1,000) |

**Titles:** 43 "Cheat Sheet", 30 "Complete Guide", 29 learning-path, 13 role
guide, 11 "Quick Reference", 11 "Best Practices", 29 other.
**Levels:** 63 beginner, 80 intermediate, 19 advanced.
**Meta descriptions:** all pages have one, but **92 exceed 160 characters**
and get cut off in Google results (e.g. the Python guide at 241, Observability at 235).

## 3. Reading experience (measured)

| Measure | Guide pages | Cheat sheets | Verdict |
|---|---|---|---|
| Body font / line height | 16 px / 1.65 | same | OK. Slightly small for long reads; 17–18 px is the norm for publications. |
| Line length | ~72 characters | **~97 characters** | Guides good. Sheets too wide (no TOC column), which is tiring to read. |
| First section heading | ~2,500 px (≈3.5 screens) | ~780 px | **Guides: too much before content** |
| Page length | Playwright 32 screens, Docker 37 | Git 25 | Long. Fine for reference, heavy for casual reading, and there's no progress cue. |
| Sidebar items in view | 17–42 | 42 | Dense. Learning sections dominate. |

Other observations:
- The **Focus mode** button (fixed, bottom-left) overlaps the last visible
  sidebar item on desktop.
- The **Mind map** button sits above every H1: a nice feature, but it's the
  first thing on every page.
- The **TOC** shows the "Words you'll meet" glossary first on guides: the
  reader's first navigation item is vocabulary.

## 4. What already exists, so reuse it rather than rebuild

| Asset | Where | Use it for |
|---|---|---|
| `KeyTakeaways` (44 pages) | `src/components/KeyTakeaways` | the "key insight" card. Restyle, don't duplicate. |
| `TenMinute` (45 pages) | `src/components/TenMinute` | becomes a "**In 60 seconds**" summary (consumption framing) |
| `CaseStudy` (32), `AISpark` (32) | components | real-world story blocks / "surprising insight" |
| Mental-model SVGs (43 pages) | inline SVG + `.mental-model` CSS | the visual-explainer style. Extend to the 80 pages without visuals. |
| `docs-index` plugin | `plugins/docs-index` | already computes track / level / **reading time** for every guide → feeds content cards, Quick Reads and related reading with **no new data pipeline** |
| `/library` page | `src/pages/library.js` | already a filterable card list → base for "Explore" and Collections |
| `og-image` plugin | `plugins/og-image` | branded share images for every page (fixed in #26) |
| Local search, PWA, light/dark, Focus mode | config / components | keep |
| `ProgressTracker` + `/dashboard` | components / Learn | keep as optional "saved / read" state. Don't build a separate "save for later". |
| GA4 events (`content_read`, `open_full_guide`, …) | `src/clientModules/analytics.js` | the only legitimate source for "popular" / "trending" labels |

## 5. SEO and safety notes

- **Preserve every URL.** Everything here is reshaping on the same paths.
  Retitling changes `<title>` / H1 but not the slug (slugs come from file
  names). That's safe, but retitle in batches and watch Search Console.
- **Don't delete learning pages.** They have index value. Demote them in
  navigation, and add cross-links from the canonical page instead.
- **Overlapping pages** (Java, Python, SQL clusters): pick one canonical
  "explainer" per topic and point the others at it. Merging or redirecting is
  a later, data-driven decision once Search Console shows which pages get
  impressions.
- **Descriptions over 160 characters:** shortening 92 descriptions is low risk
  and high value for search snippets.

## 6. Decisions needed from you (blockers)

| # | Decision | Why it matters | My recommendation |
|---|---|---|---|
| D1 | **Where do rewrites live?** `sync-from-parent.mjs` overwrites all content. | Without a decision, every improved page is reverted by the next sync. | docssheet becomes the source of truth for improved pages: add a `KEEP_LOCAL` list to the sync script (one small PR), and port improvements back to the portfolio only if you want them there. |
| D2 | **CLAUDE.md says "don't hand-write new topics"**, but the vision adds new formats (Quick Reads, comparisons, collections). | Agents follow CLAUDE.md. New writing needs explicit permission. | Allow **new formats built from existing content** first (comparisons and quick reads distilled from current guides). Allow genuinely new topics only through the Content Creator agent + PR review. |
| D3 | **What happens to exercises / "Try it" / learning paths?** | 132 pages contain them, and they're the core of the learning framing. | Keep them, but move them out of the reading flow: collapse into a "**Practice (optional)**" section at the end, and drop "Learning Path" / "Role Guides" from the top of the sidebar. No deletions. |
| D4 | **Navbar "Learn"** (CLAUDE.md: changes need a deliberate ask) | It's learning-tool framing. | Rename to **Explore**, keeping the same pages plus Collections later. |
| D5 | **Homepage**: keep `/` → `/docs/intro`? | The vision says preserve it. | Keep the redirect; redesign `/docs/intro` as the discovery page. |

## 7. What can't be judged yet

- **What's actually popular / trending.** This needs GA4 (activation pending:
  measurement ID) and 4–8 weeks of Search Console data. Until then, no
  "Trending" or "Popular" labels; use "**Editor's picks**" instead.
- **Real reading completion.** `content_read` (≥90% scroll) will measure this
  once GA4 is on.
- **Mobile.** Measurements above are desktop. The existing mobile e2e tests
  pass, but a mobile reading pass should follow the first presentation PR.
