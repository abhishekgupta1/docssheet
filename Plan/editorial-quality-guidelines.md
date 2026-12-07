# Editorial quality guidelines

The standard every docssheet page is written, rewritten and reviewed against,
by people and by agents. Pair with `content-experience-audit.md` (why) and
`content-improvement-backlog.md` (what next).

**The test for every page:** *interesting enough to open, simple enough to
understand, pleasant enough to finish, useful enough to share.*

---

## 1. Formats: pick one before writing

| Format | Reader's question | Length | Shape |
|---|---|---|---|
| **Quick Read** | "What is X, really?" | 3–5 min | hook → plain answer → one visual → why it matters → next read |
| **Visual Explainer** | "How does X work?" | 5–8 min | a diagram walked step by step |
| **Comparison** | "X or Y?" | 4–7 min | verdict first → comparison card → when each wins → myths |
| **Behind the Tech** | "What happens when…?" | 6–10 min | story of one request/event, start to finish |
| **Common Mistakes** | "Why does X keep breaking?" | 5–8 min | symptom → cause → fix, ×N |
| **Deep Dive** (existing guides) | "Teach me X properly" | 15–30 min | sections that each stand alone; summary up top |
| **Cheat Sheet** (existing) | "Remind me the syntax" | lookup | dense, scannable, no story |

Don't force a topic into a Deep Dive. Most new pieces should be Quick Reads,
Explainers and Comparisons **distilled from existing guides** (see backlog
decision D2).

## 2. Anatomy of a page

1. **Headline.** Curious and accurate (§3).
2. **Opening (≤ 60 words).** Why this matters to the reader, as a situation
   they recognise. No "This guide covers…", no "In this article we will…".
3. **The idea in one picture.** A mental-model diagram or comparison card,
   above the fold where possible.
4. **"In 60 seconds" summary** (the restyled `TenMinute`). 3–5 bullets a
   reader could stop after and still leave with something.
5. **Body.** Intuition first, then the term, then the detail.
6. **Key insight cards** (`KeyTakeaways`). At most 1 per ~800 words; each one
   a genuinely non-obvious point.
7. **Ending: "Keep exploring."** 2–4 *specific* next reads, each with a
   one-line reason ("*Why flaky tests happen: the #1 reason Playwright suites
   lose trust*"). Never just "See also: X".
8. **Optional extras, collapsed, after the ending:** practice tasks, interview
   questions, glossary, checklists. These are bonus material, never part of
   the reading flow.

**Nothing sits between the H1 and the opening paragraph** except the level
badge and reading time. No tip boxes, prerequisites, glossaries or "how to
use this page" before the reader has a reason to care. (Today the first
section starts ~3.5 screens down on guides.)

## 3. Headlines and descriptions

**Headline formula:** *the reader's question or the surprising fact* + *the
topic*. Never "X: The Complete Guide".

| Today | Better |
|---|---|
| Playwright: The Complete Guide | Playwright, Explained: Why Modern Browser Tests Stopped Being Flaky |
| Kubernetes: The Complete Guide | Kubernetes, Explained: What Actually Happens When You Deploy a Container |
| Git: The Complete Guide | How Git Really Works (and Why `git reset` Isn't Scary) |
| Networking Fundamentals: The Complete Guide | What Happens When You Type a URL? Networking, Explained |
| MCP & AI Agents: The Complete Guide | How AI Agents Use Tools: MCP, Explained |

Rules:
- Curiosity **without bait**. The page must deliver what the title promises in
  its first screen. No "you won't believe", no fake urgency, no unearned
  superlatives.
- Keep the topic's search keyword in the title (Playwright, Kubernetes…).
- ≤ 65 characters where possible (search result width).
- **Slugs never change.** Retitling is safe; renaming files is not.
- **Meta description:** 120–155 characters, a promise plus a specific payoff.
  (Today 92 pages exceed 160.)

## 4. Writing

- **Simple first.** Explain with an everyday analogy or a concrete scene,
  *then* name the term. Define every acronym once.
- **Paragraphs ≤ 4 sentences / ~80 words.** One idea per paragraph.
- **Headings say something:** "Why auto-waiting beats `sleep()`", not
  "Auto-waiting".
- **Sections stand alone.** A reader arriving from search mid-page should
  understand the section without the previous one.
- **Examples are real situations** (a sale-day traffic spike, a 2 am outage),
  not `foo`/`bar`, except in cheat sheets.
- **Code serves the explanation.** In non-reference formats, show the 5 lines
  that matter, not the 50-line file.
- **Voice:** a knowledgeable colleague explaining over coffee. Second person,
  active voice, no hype words ("revolutionary", "game-changer"), no filler
  ("It's important to note that").
- **Interview framing** (in 35 pages today) moves into the optional extras.
  The reading flow is about understanding, not exams.

## 5. Visuals

- **Every Explainer, Behind-the-Tech and Deep Dive has ≥ 1 diagram.**
  Use the existing **mental-model SVG style** (`.mental-model`, `mm-*`
  classes) so visuals look like one family and work in light/dark themes.
  Mermaid is acceptable for flows; keep it to simple ones.
- Every diagram has `<title>` / `<desc>` (accessibility) and makes sense
  without the surrounding text.
- **Comparison cards** (table or card component): 4–7 rows, verdict row last.
- No stock imagery, no AI-generated pictures pretending to be screenshots,
  and no images of text.

## 6. Accuracy and sources

- Technical claims must be **verifiable**: link the official documentation or
  a primary source for versions, limits, defaults and statistics.
- **No invented numbers, quotes, case studies or "company X does Y"** without
  a source. `CaseStudy` blocks are either sourced or clearly labelled
  *illustrative scenario*.
- Version-sensitive content states the version ("as of Playwright 1.5x").
- Original wording. Agents must not paraphrase a single source closely.
  Synthesise from several and add the site's own explanation.

## 7. Discovery and linking

- **2–4 "Keep exploring" links** at the end (§2.7), chosen for relevance:
  the next question a reader of *this* page will have.
- **3+ inbound links** for every page from related pages (22 pages have 0 today).
- Each topic has **one canonical explainer**. Overlapping pages (e.g. 14 Java
  pages) link to it rather than re-explaining.
- Labels like "Trending" or "Popular" **only from real GA4 / Search Console
  data**. Until then, "Editor's picks".

## 8. Content Consumption Quality Score (CCQS), 100 points

An **editorial heuristic** for prioritising rewrites, not proof of reader
satisfaction. Scorers (human or agent) must give a **one-line reason per
dimension**, plus the evidence (a quote or location on the page).

| Dimension | Pts | 0–40% | 70% | 100% |
|---|---:|---|---|---|
| **Accuracy & credibility** | 20 | errors or unsourced specifics | correct; some claims unsourced | correct, versioned, primary sources linked |
| **Headline & opening** | 15 | generic title; boilerplate opening | clear but flat | curious + accurate title; opening makes the reader care in ≤ 60 words |
| **Clarity & simplicity** | 15 | jargon before intuition | mostly plain; some undefined terms | intuition first; every term defined; a newcomer could follow |
| **Storytelling & curiosity** | 15 | list of facts | some examples | real situations, surprising insights, a narrative thread |
| **Visual presentation** | 15 | wall of text | one generic visual | the core idea shown visually; diagrams follow §5 |
| **Readability & flow** | 10 | long paragraphs; content starts screens down | mostly scannable | short paragraphs, meaningful headings, content in the first screen |
| **Discovery & related content** | 5 | no next step | generic "see also" | 2–4 specific next reads with reasons; ≥ 3 inbound links |
| **Freshness & relevance** | 5 | outdated versions/tools | mostly current | current versions; timely angle |

**Bands:** 90–100 excellent · 80–89 strong · 70–79 needs improvement ·
<70 rewrite first.

**Gates (fail the page regardless of score):** any factual error; any
invented statistic or source; a title the page doesn't deliver on; broken
build or links.

## 9. Review checklist (every content PR)

- [ ] Format chosen (§1); anatomy followed (§2); nothing before the opening
- [ ] Title ≤ 65 chars, keyword kept, slug unchanged; description 120–155 chars
- [ ] Opening ≤ 60 words, explains why it matters
- [ ] ≥ 1 diagram (non-reference formats), with `<title>` / `<desc>`
- [ ] Claims sourced; nothing invented (§6)
- [ ] "Keep exploring" with 2–4 specific links; page added as a link on ≥ 3 related pages
- [ ] Practice / interview / glossary content collapsed into optional extras
- [ ] CCQS before → after, with reasons, in the PR description
- [ ] `npm run verify` passes
