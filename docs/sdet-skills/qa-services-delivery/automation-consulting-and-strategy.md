---
title: "Test Automation Consulting and Strategy"
description: "How to deliver test automation consulting — readiness assessment, what to automate, tool selection scoring, ROI, proof of concept, framework migration and a P0–P3 roadmap."
sidebar_position: 5
level: advanced
tags: [qa, test-automation, consulting, strategy, roi, tool-selection]
---

# Test Automation Consulting and Strategy

The [framework page](./automation-framework-implementation.md) shows how to
*build* automation. This page covers the consulting service around it:
deciding **whether, what, with which tool, and in what order** to automate,
and proving it pays back. Clients buy this when they are starting automation,
when their automation is failing, or when they want to change tools.

:::tip How to use this page

Follow the sections in order — it is the order of a real consulting engagement,
usually a few weeks long. Each section ends with the document you hand
over. Build the framework page first; you can't advise on what you haven't built.

:::

<LevelBadge level="advanced" />

<KeyTakeaways title="After this page you can">

- Assess whether a team is ready for automation
- Choose what to automate first using a scoring model
- Compare tools with a weighted scoring matrix and a proof of concept
- Estimate automation ROI honestly, including maintenance
- Plan a framework migration without stopping releases

</KeyTakeaways>

---

## Contents {#contents}

- [1. The consulting engagement](#engagement)
- [2. Readiness assessment](#readiness)
- [3. What to automate first](#what-to-automate)
- [4. The test pyramid and test layers](#pyramid)
- [5. Tool selection](#tool-selection)
- [6. Proof of concept](#poc)
- [7. ROI — does it pay back?](#roi)
- [8. Framework migration and modernisation](#migration)
- [9. The P0–P3 roadmap](#roadmap)
- [10. AI in the automation strategy](#ai-strategy)
- [Words you'll meet](#glossary)

---

## 1. The consulting engagement {#engagement}

**In short:** discovery → audit → strategy and roadmap → framework design and
proof of concept → CI integration and handover.

| Step | Output |
|---|---|
| Discovery and scoping | Goals, systems in scope, constraints |
| Automation audit | Current-state report (if automation exists) or readiness report |
| Strategy and roadmap | What to automate, test layers, tool choice, P0–P3 roadmap |
| Framework design and PoC | Architecture document, working proof of concept on the client's app |
| CI integration and handover | Pipeline running, documentation, training session |

---

## 2. Readiness assessment {#readiness}

**In short:** automation fails when the product, environment or team is not
ready; check readiness before writing any code.

| Question | Ready | Not ready yet |
|---|---|---|
| Are the core flows stable? | Changes are mostly additions | Screens redesigned every sprint |
| Is there a stable test environment? | Deploys are predictable, data can be reset | Shared env that breaks daily |
| Can tests create their own data? | API or seed scripts exist | Data only via manual admin work |
| Are there testable hooks? | Test ids, API access, feature flags | No way to bypass captcha/2FA in test |
| Is there CI? | Every change builds automatically | Manual builds |
| Who will maintain the tests? | Named engineers with time | "QA will do it on the side" |

If three or more answers are "not ready", the first deliverable is fixing
those — not writing tests.

---

## 3. What to automate first {#what-to-automate}

**In short:** score each candidate test by value and cost; automate high
value, low cost first.

| Factor | Score 1–5 |
|---|---|
| **Business risk** if it breaks | 5 = revenue or legal impact |
| **Run frequency** | 5 = every build |
| **Manual effort** saved per run | 5 = long, boring, error-prone |
| **Stability** of the feature | 5 = rarely changes |
| **Ease** of automation | 5 = simple, testable, data available |

`Priority = Risk × Frequency × Effort × Stability × Ease` — or a simpler
sum if the client prefers. Sort, then take the top of the list into the P0 wave.

Poor candidates: one-off checks, very visual judgements, features about to be
redesigned, flows that need real hardware or real money.

**Try it:** list ten manual test cases from a product you know. Score each
factor and sort them. Are your top three the ones you would have guessed?

---

## 4. The test pyramid and test layers {#pyramid}

**In short:** put most checks at the fastest, cheapest layer that can catch
the bug; keep slow end-to-end UI tests for the critical user journeys.

```text
            ╱▔▔▔▔▔▔▔▔▔╲         E2E / UI      few: critical journeys only
           ╱  UI (E2E)  ╲
          ╱▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔╲      API / service   many: business rules, contracts
         ╱   API / contract  ╲
        ╱▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔╲   Unit / component   most: owned by developers
       ╱   Unit and component   ╲
```

A common anti-pattern is the **ice-cream cone**: most tests are slow UI
tests, few are API or unit tests. It is slow and flaky. A consultant's job is
often to move checks *down* the pyramid — for example, test 40 promo-code
rules through the API and keep one UI test that applies a code.

---

## 5. Tool selection {#tool-selection}

**In short:** agree the criteria and weights with the client first, score
three or four tools, then confirm the winner with a proof of concept.

### Weighted scoring matrix (example for a web product)

| Criterion | Weight | Playwright | Selenium | Cypress | WebdriverIO |
|---|---|---|---|---|---|
| Fits team's language skills | 5 | 4 | 5 | 3 | 4 |
| Browsers needed (incl. Safari/WebKit) | 4 | 5 | 5 | 3 | 5 |
| Speed and stability (auto-wait) | 4 | 5 | 3 | 4 | 4 |
| Mobile (native apps) in same stack | 3 | 1 | 3 (via Appium) | 1 | 5 (via Appium) |
| Debugging and reporting | 3 | 5 | 3 | 5 | 4 |
| Community and hiring pool | 3 | 4 | 5 | 4 | 3 |
| Licence / cost | 2 | 5 | 5 | 4 | 5 |
| **Weighted total** | | **Σ(weight × score)** | | | |

The scores here are an **example for one imaginary team**, not a ranking. A
Java shop with a large Selenium suite may score Selenium highest, and it
would be the right answer for them.

### Questions that decide most tool choices

- Which languages does the team already write?
- Web only, or web + native mobile + desktop?
- Which browsers must be supported?
- Does existing automation exist that must be kept or migrated?
- Where will tests run — own CI runners, or a cloud grid?
- Any rules on open source vs commercial support?

---

## 6. Proof of concept {#poc}

**In short:** a proof of concept automates 3–5 real, hard flows on the
client's app, in their CI, to prove the tool and design work there.

Pick flows that are **hard**, not easy: login with SSO (Single Sign-On),
file upload, an iframe payment widget, a slow report. Easy flows prove nothing.

PoC success criteria (agree them up front):

- [ ] All chosen flows automated and passing 10 runs in a row
- [ ] Runs in the client's CI with reports
- [ ] One client engineer added a test using only the README
- [ ] Run time and effort recorded, to feed the ROI estimate

---

## 7. ROI — does it pay back? {#roi}

**In short:** automation pays back when the manual time it saves, over many
runs, is greater than the cost to build **and maintain** it.

```text
Build cost        = tests × hours to automate each
Maintenance/year  = build cost × maintenance share (agree an estimate, e.g. 20–40%)
Savings/year      = manual hours per regression run × runs per year × hourly rate

ROI (year 1)      = (Savings − Build − Maintenance) ÷ (Build + Maintenance)
```

Worked example (all numbers are assumptions for illustration):

| Input | Value |
|---|---|
| Regression tests to automate | 200 |
| Hours to automate each | 2 → build = 400 h |
| Maintenance share | 30% → 120 h/year |
| Manual regression run | 40 h |
| Runs per year | 24 (twice a month) → 960 h saved |

Year-1 ROI = (960 − 400 − 120) ÷ (400 + 120) ≈ **0.85**, so it pays back in
the first year. If the team released only 4 times a year, savings would be
160 h and the first-year ROI would be negative.

Don't count only hours. Automation also buys **faster feedback** (bugs found
in minutes, not days) and **more frequent releases**. Say so — but don't
invent a number for it.

---

## 8. Framework migration and modernisation {#migration}

**In short:** migrate in slices — run old and new side by side, move tests by
priority, and switch off old tests only when the new ones are proven.

```text
Phase 1  New framework built; P0 flows re-written; both suites run in CI
Phase 2  P1 flows moved; old versions of moved tests switched off
Phase 3  Remaining valuable tests moved; low-value old tests deleted, not migrated
Phase 4  Old framework removed; its CI job deleted
```

Rules:

- **Don't translate line by line.** Re-design with the new tool's strengths
  (for example Selenium explicit waits → Playwright auto-waiting).
- **Migration is a chance to delete.** Tests that never failed and cover
  nothing important do not need a new home.
- **Keep releases going** — the migration must never block delivery.

---

## 9. The P0–P3 roadmap {#roadmap}

**In short:** the roadmap turns the strategy into waves the client can fund
and track.

| Wave | Timeframe (example) | Scope | Done when |
|---|---|---|---|
| **P0** | Month 1 | Framework, CI, smoke tier (critical journeys) | Smoke runs on every pull request, green for 2 weeks |
| **P1** | Months 2–3 | Core regression through API + UI | Nightly regression replaces most manual regression |
| **P2** | Months 4–6 | Cross-browser/mobile, contract tests, a11y checks | Matrix covered; contract tests block breaking API changes |
| **P3** | Ongoing | Performance baselines, visual tests, AI-assisted maintenance | Agreed per quarter |

---

## 10. AI in the automation strategy {#ai-strategy}

**In short:** use AI to write, review and repair tests faster, but keep
humans owning test design and sign-off — and measure whether it helps.

| Where AI helps | Guardrail |
|---|---|
| Drafting test cases from requirements | Human review before use |
| Writing page objects and test code (Claude Code, Copilot, Cursor) | Code review like any pull request |
| Suggesting fixes for broken locators | Never auto-merge; check the test still tests the right thing |
| Grouping failures and summarising logs | Check the root cause yourself |

Define the AI scope in the strategy document: which tasks, which tools,
what data may be shared with them (client code and data are often
confidential), and how success is measured. More in
[AI-augmented testing](./ai-product-and-llm-testing.md#ai-augmented).

---

## Words you'll meet {#glossary}

| Word | Meaning |
|---|---|
| **ROI** | Return on Investment — what you gain compared with what you spend. |
| **PoC** | Proof of Concept — a small working version that proves an approach. |
| **Ice-cream cone** | Too many UI tests, too few API/unit tests — the pyramid upside down. |
| **SSO** | Single Sign-On — one login for many apps (Okta, Azure AD). |
| **Weighted scoring** | Each criterion gets a weight; tool score = sum of weight × score. |

**Next:** [API testing →](./api-testing.md)
