---
title: "Roadmap: Learning to Deliver Every QA Service"
description: "A staged roadmap from QA engineer to someone who can deliver a full QA service catalogue — eight milestones with tasks, checks and a portfolio project each, plus role paths, certifications and time estimates."
sidebar_position: 14
level: intermediate
tags: [qa, roadmap, learning-path, portfolio, certifications, sdet]
---

# Roadmap: Learning to Deliver Every QA Service

This roadmap puts the playbook in learning order. Each **milestone** builds on
the one before it and ends with a **portfolio project** — something public you
can show a client or employer as proof you can deliver that service.

:::tip How to use this page

Do the milestones in order unless you already have the skill. For each one:
read the linked page, do the tasks, and pass the **Check** before moving on.
Publish each portfolio project to GitHub with a README — together they
become a portfolio that shows you can deliver the full service catalogue.
Time estimates assume about 6–8 hours a week and are rough guides.

:::

<LevelBadge level="intermediate" />

<KeyTakeaways title="After this roadmap you can">

- Deliver manual, automation, API, performance, security, accessibility and AI testing
- Run an engagement from discovery to final report
- Advise on automation strategy and run a QA team
- Show a public portfolio project for every service

</KeyTakeaways>

---

## Contents {#contents}

- [The roadmap at a glance](#at-a-glance)
- [Milestone 1 — Testing foundations](#m1)
- [Milestone 2 — Engagement and reporting](#m2)
- [Milestone 3 — Automation framework](#m3)
- [Milestone 4 — API and contract testing](#m4)
- [Milestone 5 — Platforms: mobile and cross-browser](#m5)
- [Milestone 6 — Non-functional: performance, security, accessibility](#m6)
- [Milestone 7 — AI testing and AI-augmented QA](#m7)
- [Milestone 8 — Consulting, management and industry depth](#m8)
- [Role paths](#role-paths)
- [Certifications](#certifications)
- [Final project: a full mock engagement](#final-project)

---

## The roadmap at a glance {#at-a-glance}

**In short:** eight milestones over roughly 9–12 months part time — foundations
first, then automation, then the specialist services, then consulting and management.

| # | Milestone | Services unlocked | Rough time |
|---|---|---|---|
| 1 | Testing foundations | Manual, functional, regression, exploratory, UAT, localization | 4–6 weeks |
| 2 | Engagement and reporting | QA audit (basic), test strategy, reporting | 2–3 weeks |
| 3 | Automation framework | Test automation | 6–8 weeks |
| 4 | API and contract testing | API testing | 3–4 weeks |
| 5 | Platforms | Web, mobile, iOS, Android, desktop, compatibility | 4–6 weeks |
| 6 | Non-functional | Performance, security, accessibility | 8–10 weeks |
| 7 | AI testing | AI/LLM testing, AI-augmented testing | 3–4 weeks |
| 8 | Consulting and management | Automation consulting, QA consulting, QA management, dedicated team, hiring, industry playbooks | Ongoing, with experience |

```text
M1 Foundations ─▶ M2 Engagement ─▶ M3 Automation ─▶ M4 API ─▶ M5 Platforms ─▶ M6 Non-functional ─▶ M7 AI ─▶ M8 Consulting & mgmt
```

---

## Milestone 1 — Testing foundations {#m1}

**In short:** learn to decide what to test and to report what's wrong —
the base of every other service.

**Read:** [Manual and functional testing](./manual-and-functional-testing.md).

**Tasks:**

1. Apply equivalence partitioning, boundary values, a decision table and a
   state diagram to four features of [Sauce Demo](https://www.saucedemo.com).
2. Write 20 test cases and one checklist for its checkout.
3. Run three 30-minute exploratory sessions with charters; log notes.
4. Log in as `problem_user` and write at least five bug reports.
5. Build a small compatibility matrix and test on three browsers and one phone.

**Check:** a friend who has never seen the app can run your test cases and
reproduce every bug from your reports alone.

**Portfolio project:** `sauce-demo-manual-testing` — a repo with test
cases, charters with session notes, bug reports and a one-page test summary.

---

## Milestone 2 — Engagement and reporting {#m2}

**In short:** learn to run testing as a service — scope it, plan it,
report it — not only to test.

**Read:** [Engagement lifecycle and consulting](./engagement-lifecycle-and-consulting.md).

**Tasks:**

1. Write a scope note and top-10 risk list for Sauce Demo.
2. Write a test strategy with entry/exit criteria.
3. Build a coverage matrix linking risks to your Milestone 1 cases.
4. Write a daily status message and a final summary report with a GO/NO-GO verdict.

**Check:** a manager could read only your summary report and make a release
decision.

**Portfolio project:** add `strategy/` and `reports/` folders to the
Milestone 1 repo.

---

## Milestone 3 — Automation framework {#m3}

**In short:** build a layered framework that runs in CI — the core
deliverable of the test automation service.

**Read:** [Automation framework implementation](./automation-framework-implementation.md),
plus the [Playwright cheat sheet](/cheatsheets/playwright) and [Git cheat sheet](/cheatsheets/git).

**Tasks:**

1. Build the framework from the page, step by step, and get every test passing.
2. Add page objects and tests for sorting, removing from cart and logout.
3. Add a fixture that logs in once per test and a `@quarantine` tag excluded in CI.
4. Push to GitHub with the CI workflow; open a pull request and see smoke tests run.
5. Write the README so someone else can add a test in 10 minutes.

**Check:** the suite passes with `fullyParallel` on three browsers, CI is
green, and the README walks through setup and adding a test.

**Portfolio project:** `playwright-ts-framework` — public repo, green CI badge,
HTML report as a CI artifact.

---

## Milestone 4 — API and contract testing {#m4}

**In short:** test services directly — faster, earlier, and where most
security bugs live.

**Read:** [API testing](./api-testing.md).

**Tasks:**

1. Explore [Restful Booker](https://restful-booker.herokuapp.com) with curl and Postman; find at least four bugs.
2. Automate positive, negative, auth and schema tests in your framework.
3. Test BOLA: can one token change a booking created with another login?
4. Write an endpoint coverage table and bug reports.

**Check:** every endpoint has positive, negative and auth tests, and your
bug reports include exact `curl` commands to reproduce.

**Portfolio project:** add an `api/` layer and tests to the framework repo,
plus `reports/api-findings.md`.

---

## Milestone 5 — Platforms: mobile and cross-browser {#m5}

**In short:** handle device and browser variety — the extra risk platform
services sell.

**Read:** [Web, mobile and desktop testing](./web-mobile-desktop-testing.md)
and the [Appium guide](/docs/sdet-skills/appium/appium-guide).

**Tasks:**

1. Build a device matrix for an app you use, from public market-share data.
2. Set up an Android emulator and Appium; automate login and one flow of a
   sample app (for example the Sauce Labs demo app).
3. Run your web smoke suite on a free device-cloud trial or Playwright's device emulation.
4. Write a store-readiness checklist for iOS and Android.

**Check:** your mobile test runs on an emulator from one command, and your
device matrix explains every choice with data.

**Portfolio project:** `appium-mobile-framework` repo with screen objects,
capabilities per platform and a README.

---

## Milestone 6 — Non-functional: performance, security, accessibility {#m6}

**In short:** add the three specialist services clients most often buy on
top of functional testing.

**Read:** [Performance](./performance-testing.md), [Security](./security-testing.md),
[Accessibility](./accessibility-testing.md).

**Tasks:**

1. **Performance:** run the k6 script; add a spike and a soak variant; write
   a performance report against an SLO you define.
2. **Security:** complete PortSwigger Academy labs for access control, SQL
   injection, XSS and authentication; run OWASP ZAP baseline against OWASP Juice
   Shop in Docker; write three findings with CVSS scores.
3. **Accessibility:** audit five pages of a public site (with keyboard,
   screen reader, axe); write a mini WCAG 2.2 AA report.

**Check:** each of the three reports starts with a verdict a non-specialist
understands, and every finding has evidence and a fix.

**Portfolio project:** `non-functional-testing-samples` — k6 scripts,
security findings report (Juice Shop), accessibility audit report.

---

## Milestone 7 — AI testing and AI-augmented QA {#m7}

**In short:** test AI features with evaluation sets, and use AI to speed
up your own QA work with human sign-off.

**Read:** [AI product and LLM testing](./ai-product-and-llm-testing.md).

**Tasks:**

1. Run the evaluation harness; connect it to a real model API.
2. Grow the golden set to 30 cases and the attack set to 15 prompts;
   report pass rates by category.
3. Add an LLM-as-a-judge check for one category; compare its verdicts with yours on 20 answers.
4. Use an AI coding assistant to write three new tests for your framework;
   record what you had to fix in review.

**Check:** you can explain your pass rates, where the judge disagreed with
you, and what the AI assistant got wrong.

**Portfolio project:** `llm-eval-harness` repo with datasets, results and a
short evaluation report.

---

## Milestone 8 — Consulting, management and industry depth {#m8}

**In short:** move from doing the work to advising on it and leading it —
this comes with experience, so treat it as ongoing.

**Read:** [Automation consulting and strategy](./automation-consulting-and-strategy.md),
[QA management, teams and hiring](./qa-management-teams-and-hiring.md),
[Industry testing playbooks](./industry-testing-playbooks.md).

**Tasks:**

1. Write a tool-selection matrix and ROI estimate for a real or imagined client.
2. Audit a team you've worked with using the seven-area scorecard (anonymised).
3. Design a dedicated-team proposal: team shape, onboarding plan, metrics, weekly report.
4. Write a one-page test strategy for two industries from the playbooks.
5. Mentor someone through Milestone 1.

**Check:** a hiring manager or client could read your consulting documents
and see how you'd run their QA.

**Portfolio project:** `qa-consulting-samples` — anonymised audit, strategy,
ROI model and team proposal.

---

## Role paths {#role-paths}

**In short:** not everyone needs every milestone in depth; pick the path
that matches the role you want.

| Target role | Deep | Working knowledge | Optional |
|---|---|---|---|
| **Manual / functional QA** | M1, M2 | M4, M5 | M6 (a11y) |
| **SDET / automation engineer** | M1, M3, M4 | M5, M6, M7 | M8 (consulting) |
| **Performance engineer** | M3, M6 (performance) | M4 | Observability, SRE topics |
| **Security tester** | M4, M6 (security) | M1, M3 | Networking, cloud |
| **Accessibility specialist** | M1, M6 (a11y) | M3 | Front-end HTML/ARIA |
| **AI QA engineer** | M3, M7 | M4, M6 (security) | Data engineering basics |
| **QA lead / manager / consultant** | M2, M8 | All others | Leadership and MBA topics |

---

## Certifications {#certifications}

**In short:** certifications help clients and recruiters trust you, but
your portfolio projects prove more — do both.

| Area | Certification |
|---|---|
| Foundations | ISTQB Certified Tester Foundation Level (CTFL) |
| Test analysis | ISTQB Advanced Test Analyst (CTAL-TA) |
| Automation | ISTQB Advanced Test Automation Engineering (CTAL-TAE) |
| Management | ISTQB Advanced Test Management (CTAL-TM) |
| Performance | ISTQB Performance Testing (CT-PT) |
| Security | ISTQB Security Tester (CT-SEC); Burp Suite Certified Practitioner; OSCP for penetration testing |
| Mobile | ISTQB Mobile Application Testing (CT-MAT) |
| Accessibility | IAAP CPACC and WAS; US DHS Trusted Tester |
| AI | ISTQB AI Testing (CT-AI); ISTQB Testing with Generative AI (CT-GenAI) |
| Agile | ISTQB Agile Tester |

Check the certifying body's website for the current syllabus versions and
names before you book an exam — they change. Add any you earn to your CV
and LinkedIn profile.

---

## Final project: a full mock engagement {#final-project}

**In short:** run one complete engagement on a practice app, from discovery
to final report, using every milestone.

Pick an open practice app with a UI and an API (for example
[OWASP Juice Shop](https://owasp.org/www-project-juice-shop/), run locally in Docker) and deliver:

1. Scope note and risk list
2. Test strategy and coverage matrix
3. Manual and exploratory results with bug reports
4. Automated UI + API suite in CI
5. Performance, security and accessibility mini-reports
6. Final summary report with GO/NO-GO verdict, root-cause analysis and recommendations
7. A 10-minute recorded walkthrough, as you'd present to a client

**Done when:** everything is in one public repo with a README that links
each deliverable to the service it proves.

**Back to:** [Overview and service map](./overview.md)
