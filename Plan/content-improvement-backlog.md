# Content improvement backlog

Ranked work coming out of `content-experience-audit.md`, done to the standard
in `editorial-quality-guidelines.md`. Every item ships as a **small,
independently reviewable PR** that passes `npm run verify`, and every PR is
merged by a person.

**Scoring:** Impact = reader impact (H/M/L) · Effort = S (< ½ day) / M (1–2 days) /
L (3+ days) · SEO risk = chance of hurting existing rankings (L/M/H).
Priority = P0 (do now) / P1 (next) / P2 (later / after data).

---

## 0. Blockers (decide before content rewrites start)

| ID | Item | Owner | Notes |
|---|---|---|---|
| D1 | Rewrites survive `sync-from-parent.mjs` | you decide → me | Recommended: `KEEP_LOCAL` list in the sync script (PR B1) |
| D2 | Permission for new formats built from existing content (amend CLAUDE.md "don't hand-write new topics") | you | Needed before Quick Reads / Comparisons |
| D3 | Exercises / learning paths → collapsed "Practice (optional)", demoted in sidebar | you | No deletions, no URL changes |
| D4 | Navbar "Learn" → "Explore" | you | CLAUDE.md requires an explicit ask |
| D5 | GA4 activation (measurement ID) | you | Needed for any "popular/trending" and to measure the rewrites |

## 1. Ranked backlog

| ID | Item | Pages | Impact | Effort | SEO risk | Pri |
|---|---|---|:-:|:-:|:-:|:-:|
| **B1** | Sync-script `KEEP_LOCAL` list, so improved pages aren't overwritten | `scripts/sync-from-parent.mjs` | H (unblocks everything) | S | L | **P0** |
| **B2** | Shorten 92 meta descriptions over 160 chars to 120–155 | 92 pages (front matter only) | M | S | L (positive) | **P0** |
| **B3** | **Reading-flow template**: nothing before the opening; "In 60 seconds" summary; glossary/prereqs/"How to use" moved below; practice and interview content collapsed at the end | layout via the `TenMinute`/`Exercises` components + per-page front-matter edits | H | M | L | **P0** |
| **B4** | **Typography pass**: 17–18 px body on articles, cheat-sheet line length ≤ 80 chars, spacing, heading rhythm; fix Focus-mode button overlapping the sidebar | `src/css/custom.css`, FocusModeButton | H | S | L | **P0** |
| **B5** | **Insight & comparison components**: restyle `KeyTakeaways` as an insight card; add a `Comparison` card (table-based, mobile-friendly) | components + MDX registration | M | S | L | **P0** |
| **B6** | **"Keep exploring" block**: 2–4 related reads per page, from front matter `related:` with a fallback by track + tags via `docs-index`, rendered after content (replaces the bare "See also") | `src/theme/DocItem`, `plugins/docs-index` | H | M | L | **P0** |
| **B7** | **Rewrite the 20 priority pages** (§2): title, opening, first-screen visual, "In 60 seconds", insight cards, ending; content kept, reorganised | 20 pages, 4 PRs of 5 | H | L | M (titles change) | **P0** |
| **B8** | **Discovery landing**: `/docs/intro` → Editor's picks, Explore by topic (cards with visual, one-liner, track, reading time, format), Quick Reads, Visual Explainers, Comparisons, Recently updated | `docs/intro.md` + a `ContentCard` grid fed by `docs-index` | H | M | L | P1 |
| **B9** | Link the 22 orphan pages in (QA Services Delivery from QA guides/sheets; Incident Response subpages from the SRE guides) | ~30 pages | M | S | L (positive) | P1 |
| **B10** | Canonical-explainer map for overlap clusters (Java 14 pages, Python ~14, SQL 6): each cluster points to one canonical page | ~35 pages | M | M | M | P1 |
| **B11** | Visuals for the 80 docs pages without any, in mental-model SVG style; priority pages first | 80 pages | H | L | L | P1 |
| **B12** | Sidebar restructure: tracks first; Fundamentals / Role Guides / Learning Path grouped under one collapsed "Study plans" | `sidebars.js` | M | S | L (URLs unchanged) | P1 (after D3) |
| **B13** | Reading progress bar + time left on long articles | small client component | M | S | L | P1 |
| **B14** | Share buttons (copy link, LinkedIn, X), no third-party scripts | DocItem footer | M | S | L | P1 |
| **B15** | First **Comparisons** distilled from existing guides: Selenium vs Playwright, Docker vs Kubernetes, REST Assured vs Postman, JMeter vs k6, Terraform vs CloudFormation | new pages | H | M | L | P1 (after D2) |
| **B16** | First **Quick Reads** distilled from existing guides: What is an API gateway? · What happens during a DNS lookup? · What is an AI agent? · Why do tests get flaky? · What is a container, really? | new pages | H | M | L | P1 (after D2) |
| **B17** | **Collections**: Understanding Modern AI, Test Automation Today, How the Internet Works, Running Production | `/library` filters + collection pages | M | M | L | P2 |
| **B18** | Split the 75-minute tooling-landscape page into a readable overview plus linked sections | 1 page → sub-pages | M | M | **H** (top-ranking risk) | P2 (needs Search Console data) |
| **B19** | "Trending / Popular" rails from GA4 + Search Console data | landing, related | M | M | L | P2 (after D5 + 4–8 weeks) |
| **B20** | CCQS reviewer agent: scores a page against §8 with reasons, comments on PRs | GitHub Action (free tier) | M | M | L | P2 |
| **B21** | Content Creator agent (DS-021): topic → research → format → draft → visual → CCQS gate → PR | GitHub Action / Claude Code | H | L | L (PR-gated) | P2 (after B7 sets the benchmark) |

## 2. The 20 priority pages (B7)

Chosen by **topic demand** (high-volume search and social subjects) × **gap**
against the guidelines. All share today's pattern: "*X: The Complete Guide*",
a boilerplate opening, the first section ~3.5 screens down, and practice
blocks inside the reading flow. Every one already has a mental-model SVG to
build the first-screen visual from.

| # | Page | Read time | Specific problems beyond the shared pattern | Batch |
|---|---|---|---|:-:|
| 1 | `docs/intro.md` | 2 min | Text list; no cards/visuals; feature list instead of content (→ B8) | B8 |
| 2 | `sdet-skills/playwright/playwright-guide` | 12 min* | Interview framing in the opening | 1 |
| 3 | `sdet-skills/selenium/selenium-guide` | 12 min* | — | 1 |
| 4 | `sdet-skills/postman/postman-guide` | 12 min* | — | 1 |
| 5 | `sdet-skills/appium/appium-guide` | 14 min* | — | 1 |
| 6 | `sdet-skills/jmeter/jmeter-guide` | 14 min* | Description 158 chars | 1 |
| 7 | `sde-skills/docker-basics/docker-basics-guide` | 24 min | Description 187 chars; 1 overlong paragraph | 2 |
| 8 | `sde-skills/git/git-guide` | 25 min | — | 2 |
| 9 | `sde-skills/python/python-guide` | 23 min | Description 241 chars; overlaps ~13 Python pages (B10) | 2 |
| 10 | `sre-skills/kubernetes/kubernetes-guide` | 20 min | — | 2 |
| 11 | `sre-skills/networking-fundamentals/…-guide` | 13 min | Ideal "What happens when you type a URL" angle | 2 |
| 12 | `sre-skills/aws/aws-guide` | 28 min | 4 overlong paragraphs; 14 tables (card candidates) | 3 |
| 13 | `sre-skills/terraform/terraform-guide` | 23 min | — | 3 |
| 14 | `sre-skills/ci-cd-pipelines/ci-cd-pipelines-guide` | 27 min | Title 63 chars of tool names | 3 |
| 15 | `sre-skills/observability-grafana-prometheus/…-guide` | 24 min | Description 235 chars | 3 |
| 16 | `sre-skills/linux-administration/…-guide` | 17 min | 1 overlong paragraph | 3 |
| 17 | `sre-skills/mcp-ai-agents/mcp-ai-agents-guide` | 15 min | Hot topic; sits under SRE, not AI | 4 |
| 18 | `sre-skills/ai-assisted-engineering-workflows/…-guide` | 15 min | Description 188 chars | 4 |
| 19 | `sre-skills/incident-response-mastery/overview` | 2 min | "Study path" framing; 7 orphaned sub-pages | 4 |
| 20 | `sdet-skills/test-automation-tooling-landscape/…` | 75 min | Too long to read; needs an overview layer (split later, B18) | 4 |

\* Prose time; code-heavy pages are ~30 screens long.

**Definition of done per page:** the checklist in the guidelines (§9), the
CCQS before → after with reasons in the PR, and the **URL unchanged**.

## 3. Proposed PR sequence

Each line is one PR. Nothing merges without your review.

| # | PR | Depends on | Size |
|---|---|---|---|
| 1 | This audit + guidelines + backlog (`Plan/`) | — | docs only |
| 2 | **B1** sync-script `KEEP_LOCAL` + CLAUDE.md wording for D1/D2 | D1, D2 | S |
| 3 | **B2** meta descriptions (92 pages, front matter only) | 2 | S |
| 4 | **B4** typography + Focus-mode overlap fix | — | S |
| 5 | **B5** insight + comparison components | — | S |
| 6 | **B3** reading-flow template, shown on 1 pilot page (Playwright) | 2, 5 | M |
| 7 | **B6** "Keep exploring" related reading | — | M |
| 8–11 | **B7** priority pages in 4 batches of 5 (CCQS before → after in each) | 6, 7 | L each |
| 12 | **B8** discovery landing (`/docs/intro`) | 5, 8 | M |
| 13 | **B9** orphan linking | — | S |
| then | B10–B21 by priority, re-ranked once GA4 / Search Console data exists | | |

## 4. How we'll know it worked (after GA4 is on)

| Signal | Source | Target direction |
|---|---|---|
| `content_read` rate on rewritten vs untouched pages | GA4 event | ↑ |
| Pages per session; "Keep exploring" click-through | GA4 | ↑ |
| Returning visitors (28-day) | GA4 | ↑ |
| Search CTR on retitled pages (same position) | Search Console | ↑, with no position loss |
| Social referral sessions | GA4 + UTM conventions (`Plan/ANALYTICS.md`) | ↑ |

Compare 4 weeks before and after each batch. If a retitled batch loses
search position, revert its titles (slugs never change, so this is cheap).
