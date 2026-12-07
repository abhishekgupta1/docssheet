---
title: "Engagement Lifecycle, QA Audit and Consulting"
description: "How a QA engagement runs from discovery call to final report — with templates for the scope note, QA audit, test strategy, coverage matrix, status report and summary report."
sidebar_position: 2
level: intermediate
tags: [qa, qa-consulting, qa-audit, test-strategy, test-plan]
---

# Engagement Lifecycle, QA Audit and Consulting

Every QA service — manual, automation, security, anything — runs through the
same four phases. This page gives you the questions, the templates and the
checklists for each phase. It also covers the **QA consulting and audit**
service, which is these same phases sold on their own.

:::tip How to use this page

Read it once from top to bottom. Then keep it open as a template library:
copy the scope note, audit checklist, strategy outline and report templates
into your own work. Each section starts with **In short** and ends with a
**Try it** you can do on any product you know.

:::

<LevelBadge level="intermediate" />

<KeyTakeaways title="After this page you can">

- Run a discovery call and write a one-page scope note
- Audit an existing QA process across seven areas and score it
- Write a test strategy and a coverage matrix
- Send daily/weekly status and a final summary report that managers read

</KeyTakeaways>

---

## Contents {#contents}

- [1. Phase 1 — Discovery](#discovery)
- [2. Phase 2a — The QA audit](#qa-audit)
- [3. Phase 2b — Test strategy and test plan](#test-strategy)
- [4. The coverage matrix](#coverage-matrix)
- [5. Phase 3 — Execution](#execution)
- [6. Phase 4 — Reporting and delivery](#reporting)
- [7. Selling QA consulting as a service](#consulting-service)
- [Words you'll meet](#glossary)

---

## 1. Phase 1 — Discovery {#discovery}

**In short:** in discovery you learn what the product does, what could go
wrong, and what "done" means to the client — before you promise anything.

### Questions to ask in the discovery call

| Area | Questions |
|---|---|
| Product | What does it do? Who uses it? Which flows make money? |
| Change | How often do you release? What is changing in the next 3 months? |
| Pain | What went wrong recently? Where do bugs come from — new features, integrations, old code? |
| Current QA | Who tests now? What is automated? Where do tests run? |
| Tech | Which languages, frameworks, cloud, CI tool? Web, mobile, desktop, API? |
| Rules | Any laws or standards: GDPR (EU data privacy), HIPAA (US health data), PCI DSS (card payments), WCAG? |
| Access | Test environments, test accounts, VPN, repos, Jira, design files |
| Success | What would make this engagement a success in 3 months? |

### Output: the one-page scope note

```text
SCOPE NOTE — <Client> <Product> — <date>

Goal:            Stop payment bugs reaching production before the Q4 launch.
In scope:        Web checkout, payments API, iOS and Android apps (latest 2 OS versions).
Out of scope:    Admin back-office, load testing (phase 2).
Top risks:       1) Payment provider integration  2) Promo-code rules  3) Old Android devices
Environments:    staging.example.com (daily deploys), test cards from payment provider sandbox
Team:            1 QA lead (part time), 2 QA engineers
Timeline:        Audit 1 week → strategy 1 week → execution 8 weeks
Reporting:       Daily Slack summary, weekly report every Friday, go/no-go before each release
Open questions:  Who approves releases? Is there production monitoring we can read?
```

**Try it:** write a scope note for a public practice site such as
[Sauce Demo](https://www.saucedemo.com). Invent a goal, then fill every line.

---

## 2. Phase 2a — The QA audit {#qa-audit}

**In short:** a QA audit scores the current process in seven areas, finds the
biggest gaps, and ranks the fixes by value and effort.

### The seven audit areas

| # | Area | What you look at | Evidence to collect |
|---|---|---|---|
| 1 | **Process** | How work moves from idea to release; when testing happens | Workflow diagram, Definition of Done |
| 2 | **Test design and coverage** | Are the risky flows tested? Are tests written well? | Test cases, coverage matrix, gaps |
| 3 | **Automation** | What is automated, how stable, how fast | Framework repo, pass rate, flaky tests, run time |
| 4 | **Environments and data** | Can testers get a stable environment and good data? | Env list, how data is created and reset |
| 5 | **CI/CD** | Do tests run on every change? Do failures block releases? | Pipeline config, build history |
| 6 | **Defect management** | Are bugs clear, triaged, fixed in time? | Bug samples, age of open bugs, reopen rate |
| 7 | **People and skills** | Roles, skills, workload, knowledge sharing | Skills matrix, interviews |

### Scoring each area

Use a simple 1–5 maturity scale so clients can see progress later.

| Score | Meaning |
|---|---|
| 1 | Ad hoc — depends on individuals, nothing written down |
| 2 | Repeatable — some habits, not consistent |
| 3 | Defined — written process that most people follow |
| 4 | Measured — metrics are tracked and used |
| 5 | Improving — the team changes the process based on its metrics |

### Metrics to pull during the audit

| Metric | How to calculate | Healthy sign (rule of thumb) |
|---|---|---|
| **Defect escape rate** | bugs found in production ÷ all bugs found, per release | Falling release on release |
| **Mean time to fix** | average days from bug opened to closed, by severity | Critical bugs fixed in days, not weeks |
| **Reopen rate** | reopened bugs ÷ fixed bugs | Low single-digit percent |
| **Automation pass rate** | passed runs ÷ all runs on main branch | High and stable, few "just rerun it" |
| **Flaky test rate** | tests that pass and fail on the same code ÷ all tests | As close to zero as possible |
| **Suite run time** | minutes from trigger to result | Short enough to run on every pull request |

These "healthy sign" values are guidance, not industry standards. Compare
the client with their own past numbers first.

### Output: the audit report outline

```text
1. Executive summary (half a page: 3 biggest problems, 3 biggest wins available)
2. Scorecard: 7 areas × score 1–5, with one line of evidence each
3. Findings: each with evidence, impact, recommendation
4. Roadmap: quick wins (≤2 weeks), mid-term (1–3 months), long-term (3–6 months)
5. Appendix: metrics, interview notes, sample bugs
```

**Try it:** score a team you have worked in on the seven areas. Write one
finding in the format *evidence → impact → recommendation*.

---

## 3. Phase 2b — Test strategy and test plan {#test-strategy}

**In short:** the **strategy** says *how* the product will be tested and
why; the **plan** says *who does what, when* for one release or project.

### Test strategy outline

```text
1. Scope and goals            — what quality means for this product
2. Risks                      — top 10 product risks, ranked by impact × likelihood
3. Test levels                — unit / API / integration / UI / end-to-end: who owns each
4. Test types                 — functional, regression, performance, security, accessibility...
5. Manual vs automated        — what gets automated first and why
6. Environments and data      — which env for which test, how data is created and reset
7. Tools                      — test management, automation framework, CI, reporting
8. Entry and exit criteria    — when testing can start, when a release is "good enough"
9. Defect process             — severity/priority definitions, triage meeting, SLAs
10. Reporting                 — what is reported, to whom, how often
```

### Entry and exit criteria (example)

| | Criteria |
|---|---|
| **Entry** | Build deployed to staging; smoke tests pass; release notes shared; test data ready |
| **Exit** | All critical/high bugs fixed or accepted by product owner; regression suite passed; no open blocker; performance within SLO |

### Severity vs priority

**Severity** is how bad the bug is for the user. **Priority** is how soon the
team will fix it. They are set by different people and can differ.

| Severity | Example |
|---|---|
| Blocker | Nobody can log in |
| Critical | Payments fail for one card type |
| Major | Search ignores filters |
| Minor | Wrong icon on a secondary button |
| Trivial | Typo in the footer |

A typo in the company name on the home page is low severity but high
priority.

**Try it:** list five risks for an online shop. Score each for impact (1–5)
and likelihood (1–5), multiply, and sort. The top three decide what you test first.

---

## 4. The coverage matrix {#coverage-matrix}

**In short:** a coverage matrix maps each requirement or risk to its tests,
so anyone can see what is tested, how, and what is not.

| Requirement / risk | Priority | Manual cases | Automated tests | Platforms | Status |
|---|---|---|---|---|---|
| Login with email + password | P0 | TC-01..05 | `login.spec.ts` | Web, iOS, Android | ✅ Covered |
| Checkout with saved card | P0 | TC-20..28 | `checkout.spec.ts` | Web, iOS | ⚠️ Android missing |
| Promo code rules | P1 | TC-40..52 | — | Web | ❌ Not automated |
| Order history pagination | P2 | TC-60..62 | — | Web | ✅ Manual only |

**P0–P3** is a common priority scale: P0 = must work or the business stops,
P3 = nice to have.

---

## 5. Phase 3 — Execution {#execution}

**In short:** execution is a loop — test, report bugs, triage, retest,
regress — with a short status message every day.

```text
new build ──▶ smoke test ──▶ planned + exploratory testing ──▶ bug reports
    ▲                                                            │
    └──── retest fixes + regression ◀── triage (daily/weekly) ◀──┘
```

### Daily status message (Slack/Teams)

```text
QA status — Tue 14 Oct — build 2.8.1 (staging)
✅ Done: checkout (web) 42/45 cases, promo codes explored (2 charters)
🐞 New bugs: 3 (1 critical: PAY-311 Visa 3-D Secure loops back to cart)
⏭️ Next: Android checkout, retest PAY-298/301
🚧 Blocked: iOS build not on TestFlight yet
Release risk: MEDIUM — PAY-311 must be fixed before Thursday go/no-go
```

### Triage meeting rules

- Short and regular (15–30 minutes).
- Product owner, dev lead and QA lead attend.
- For every new bug decide: valid? severity, priority, owner, target release.
- Bugs not triaged within one working day are a process smell.

---

## 6. Phase 4 — Reporting and delivery {#reporting}

**In short:** the final report tells a non-tester whether the product is safe
to ship, backed by numbers and a short list of what to fix next.

### Summary report outline

```text
1. Verdict: GO / GO WITH RISKS / NO GO — one sentence why
2. What was tested: scope, platforms, builds, dates
3. Results: cases run/passed/failed/blocked, automation results, coverage vs plan
4. Open defects by severity, with the top 5 described in one line each
5. Risks accepted by the product owner
6. Root-cause analysis: where bugs came from (requirements, code, config, data, integrations)
7. Recommendations: 3–5 process improvements for next release
```

### Root-cause categories

Tag every production bug with one cause. After a few releases the pattern
tells you where to invest.

| Cause | Typical fix |
|---|---|
| Missing / unclear requirement | Review stories with QA before development ("three amigos") |
| Coding error | Unit tests, code review checklists |
| Integration / contract change | Contract tests between services |
| Configuration / environment | Config as code, environment parity |
| Test gap | Add to coverage matrix and regression suite |

**Try it:** take the last five bugs from any project you know. Tag each with
one root cause and write the one fix that would have caught the most.

---

## 7. Selling QA consulting as a service {#consulting-service}

**In short:** QA consulting is phases 1, 2 and 4 on their own — a fixed-length
audit with a roadmap — often followed by help doing the work.

| Engagement | Typical length | Deliverables |
|---|---|---|
| **QA audit** | 1–3 weeks | Scorecard, findings, roadmap |
| **QA process setup** | 1–3 months | Strategy, templates, tools set up, team trained |
| **Ongoing advisory** | Monthly | Metrics review, coaching, release reviews |

### When clients need it

- Users complain, or ratings drop after releases.
- Critical bugs reach production.
- Testing takes longer than development.
- A new product or big re-architecture is starting.
- Automation exists but nobody trusts it.

### What it takes to deliver

- Several years of hands-on testing across manual and automation work.
- Knowing several team setups: Scrum, Kanban, continuous delivery.
- Being able to read a CI pipeline and a test framework quickly.
- Writing and presenting for managers: short, evidence-first, with a clear ask.
- Tact: an audit criticises someone's work. Report on the process, not on people.

---

## Words you'll meet {#glossary}

| Word | Meaning |
|---|---|
| **Definition of Done** | The checklist a story must meet before it counts as finished. |
| **Go/no-go** | The meeting or decision on whether a release ships. |
| **Three amigos** | Product, developer and tester review a story together before building it. |
| **Smoke test** | A quick check that the build works at all before deeper testing. |
| **Exploratory testing** | Learning, designing and testing at the same time, guided by a charter. |
| **Maturity model** | A scale (here 1–5) that shows how established a practice is. |

**Next:** [Manual and functional testing →](./manual-and-functional-testing.md)
