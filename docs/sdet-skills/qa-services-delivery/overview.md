---
title: "QA Services Delivery: Overview and Service Map"
description: "A map of every service a full-stack QA company offers — manual, automation, API, mobile, performance, security, accessibility, AI/LLM testing, consulting and QA management — and what it takes to deliver each one."
sidebar_position: 1
level: intermediate
tags: [qa, sdet, qa-services, test-strategy, playbook]
---

# QA Services Delivery — Overview and Service Map

This playbook answers one question: **what does it take to deliver every
service a modern QA (Quality Assurance) company sells?** For each service it
covers the knowledge you need, the tools, the framework you build, the
documents you hand over, and a roadmap to learn it.

:::tip How to use this page

Start here. The **service map** shows every service in one table, with the
page that teaches it. Then read the [engagement lifecycle](./engagement-lifecycle-and-consulting.md),
because every service runs through the same four phases. After that, pick
services in the order of the [roadmap](./roadmap-and-portfolio-projects.md).
Every page has **In short** summaries under each heading and **Try it**
exercises you can do on free practice sites.

:::

<LevelBadge level="intermediate" />

<TenMinute minutes={10}>

1. Read the service map table below
2. Look at the "What it takes" table to see which skills repeat across services
3. Skim the four-phase delivery model
4. Open the [roadmap](./roadmap-and-portfolio-projects.md) and pick your first milestone

</TenMinute>

<KeyTakeaways title="After this page you can">

- Name every service in a full QA catalogue and say what the client gets from each
- Explain which skills and tools each service needs
- Describe the four phases every QA engagement goes through
- Choose where to start learning, based on your current role

</KeyTakeaways>

**Where this list comes from.** The service list is modelled on the public
catalogue of QA outsourcing companies, for example
[QA Madness](https://www.qamadness.com/services/). The content in this
playbook is written from scratch. It describes how to *do* the work, not how
any one company does it.

---

## Contents {#contents}

- [1. The service map](#service-map)
- [2. What it takes, service by service](#what-it-takes)
- [3. The four-phase delivery model](#delivery-model)
- [4. Skills that every service shares](#shared-skills)
- [5. The pages in this playbook](#pages)
- [Words you'll meet](#glossary)

---

## 1. The service map {#service-map}

**In short:** a full QA catalogue has six groups: testing services, advisory
and management, testing by platform, testing types, industry playbooks, and
"beyond QA" (security and staffing).

### Core testing services

| Service | What the client gets | Learn it here |
|---|---|---|
| **Manual testing** | People test the product like real users: features, edge cases, look and feel | [Manual and functional testing](./manual-and-functional-testing.md) |
| **Test automation** | Scripts that re-check the product on every change, run in CI (Continuous Integration — the server that builds and tests every change) | [Framework implementation](./automation-framework-implementation.md) |
| **API testing** | Checks of the services behind the screens: data, errors, security, speed | [API testing](./api-testing.md) |
| **Performance testing** | Proof of how fast and stable the system is under load | [Performance testing](./performance-testing.md) |
| **Security testing** | Findings on how an attacker could break in, with fixes | [Security testing](./security-testing.md) |
| **Accessibility testing** | An audit against WCAG (Web Content Accessibility Guidelines) and the laws that use it | [Accessibility testing](./accessibility-testing.md) |
| **AI product and LLM testing** | Evidence that an AI feature answers correctly and safely | [AI product and LLM testing](./ai-product-and-llm-testing.md) |
| **AI-augmented testing** | Using AI tools to make the QA team faster, with humans signing off | [AI product and LLM testing](./ai-product-and-llm-testing.md#ai-augmented) |

### Advisory and management

| Service | What the client gets | Learn it here |
|---|---|---|
| **QA consulting and audit** | A report on what is wrong with their QA process and a plan to fix it | [Engagement lifecycle and consulting](./engagement-lifecycle-and-consulting.md) |
| **Test automation consulting** | A tool choice, framework design, proof of concept and roadmap | [Automation consulting and strategy](./automation-consulting-and-strategy.md) |
| **QA management** | Someone who owns the QA process, metrics and defect flow | [QA management, teams and hiring](./qa-management-teams-and-hiring.md) |
| **Dedicated QA team** | A full-time QA team that works inside the client's team | [QA management, teams and hiring](./qa-management-teams-and-hiring.md#dedicated-team) |
| **Hire QA engineers / recruitment and outstaffing** | Vetted engineers placed on the client's team | [QA management, teams and hiring](./qa-management-teams-and-hiring.md#hiring) |

### Testing by platform

| Platform | Main extra challenge | Learn it here |
|---|---|---|
| **Web apps** | Many browsers, screen sizes and network speeds | [Web, mobile and desktop](./web-mobile-desktop-testing.md#web) |
| **Mobile apps (iOS, Android)** | Thousands of devices, OS versions, app store rules | [Web, mobile and desktop](./web-mobile-desktop-testing.md#mobile) |
| **Desktop apps** | Windows/macOS/Linux differences, installers, updates | [Web, mobile and desktop](./web-mobile-desktop-testing.md#desktop) |
| **APIs** | No screen: you test contracts and data directly | [API testing](./api-testing.md) |

### Testing types (sometimes sold as "solutions")

Functional, UI/GUI (Graphical User Interface), regression, exploratory,
acceptance, integration, compatibility and localization testing. They are
all in [Manual and functional testing](./manual-and-functional-testing.md).
Performance and accessibility have their own pages.

### Industry playbooks

E-commerce, healthcare, fintech, gaming, IoT (Internet of Things),
blockchain, e-learning, AI and big data, business software (SaaS) and
startups. Each has different risks and rules. See
[Industry testing playbooks](./industry-testing-playbooks.md).

**Try it:** write down one product you use every day (a banking app, a food
delivery app). Using the tables above, list which five services a QA company
would sell to the team that builds it, and why.

---

## 2. What it takes, service by service {#what-it-takes}

**In short:** every service needs a mix of knowledge, tools, a thing you
build, and a document you hand over. The table shows the minimum for each.

| Service | Knowledge you need | Main tools | What you build | What you hand over |
|---|---|---|---|---|
| Manual testing | Test design techniques, the product's domain, bug writing | Jira, TestRail or Qase, browser DevTools | Test cases, checklists, exploratory charters | Test report, bug list, coverage matrix |
| Test automation | One programming language, a test framework, Git, CI | Playwright, Selenium, Cypress, WebdriverIO, Appium | A layered test framework in a Git repo | Framework repo, CI pipeline, README, reports |
| Automation consulting | Everything above, plus tool comparison and ROI (Return on Investment) maths | Scoring matrix, proof of concept | A proof of concept on the client's app | Audit report, tool decision, P0–P3 roadmap |
| API testing | HTTP, REST/GraphQL, JSON, authentication (OAuth, tokens) | Postman, Playwright request, REST Assured, Pact | API test suite, schema/contract checks | API coverage report, defect list |
| Performance testing | Load models, percentiles, system bottlenecks | k6, JMeter, Gatling, Grafana | Load scripts, test data, dashboards | Performance report against SLOs (Service Level Objectives) |
| Security testing | OWASP (Open Worldwide Application Security Project) risks, HTTP, auth, basic networking | OWASP ZAP, Burp Suite, Semgrep, Trivy | Scan pipeline, manual test notes | Findings report with severity and fixes |
| Accessibility testing | WCAG 2.2, assistive technology, the laws (ADA, EAA, Section 508) | axe-core, Lighthouse, NVDA, VoiceOver, TalkBack | Automated a11y checks, manual audit notes | Audit report, compliance score, fix roadmap |
| AI/LLM testing | How LLMs (Large Language Models) and RAG (Retrieval-Augmented Generation) fail, evaluation methods | pytest, promptfoo, DeepEval, LLM-as-judge | Golden dataset, attack prompts, eval harness | Evaluation report, regression suite |
| Mobile testing | iOS/Android differences, device matrix, app stores | Appium, XCUITest, Espresso, BrowserStack | Device matrix, mobile test suite | Device coverage report, store-readiness checklist |
| Desktop testing | OS differences, installers, file systems | WinAppDriver/FlaUI, pywinauto, Playwright for Electron | Install/upgrade test plan, UI automation | Compatibility report |
| QA consulting and audit | QA processes, metrics, how teams ship software | Interviews, metrics from Jira and CI | Current-state map, gap analysis | Audit report and improvement plan |
| QA management | Planning, metrics, people leadership, triage | Jira dashboards, test management tool | Process, standards, dashboards | Weekly QA status, release sign-off |
| Dedicated team / hiring | Interviewing, onboarding, skills matrix | ATS (Applicant Tracking System), take-home tasks | Hiring loop, onboarding plan | Placed engineers, onboarding report |

**Try it:** pick the two rows closest to your current job. For each, mark
every item in "Knowledge you need" as *have*, *partly* or *missing*. The
*missing* items are your first learning targets.

---

## 3. The four-phase delivery model {#delivery-model}

**In short:** almost every QA engagement runs in four phases — understand,
plan, test, report — and each phase has fixed outputs.

```text
 1. DISCOVERY            2. AUDIT & STRATEGY         3. EXECUTION               4. DELIVERY & MANAGEMENT
 ─────────────           ────────────────────        ─────────────              ─────────────────────────
 goals, scope,     ──▶   current-state review, ──▶   test cycles, bug    ──▶    final report, metrics,
 risks, access            test strategy, tools,       triage, regression,         root-cause analysis,
                          coverage matrix, PoC        daily status                recommendations, handover
```

| Phase | Typical length | Key output |
|---|---|---|
| Discovery | 1–5 days | Scope note, risk list, access checklist |
| Audit and strategy | 1–3 weeks | Test strategy, coverage matrix, tool decision |
| Execution | Weeks to months | Test runs, bug reports, status reports |
| Delivery and management | Ongoing / at the end | Summary report, metrics, recommendations |

The lengths above are typical ranges, not rules. The
[engagement lifecycle page](./engagement-lifecycle-and-consulting.md) gives
a template for every output.

**Try it:** for a product you know, write one line for each phase: what
would you need to learn in discovery, and what would you hand over at the end?

---

## 4. Skills that every service shares {#shared-skills}

**In short:** six skills show up in every service. Learn them first and each
new service becomes much easier.

1. **Test design** — choosing *what* to test: equivalence classes, boundary
   values, state transitions, risk-based testing. See
   [test design techniques](./manual-and-functional-testing.md#test-design).
2. **Bug reporting** — a bug nobody can reproduce is not fixed. See
   [the bug report template](./manual-and-functional-testing.md#bug-reports).
3. **HTTP and the browser** — status codes, headers, cookies, DevTools. Every
   web, API, security and performance test uses this.
4. **One programming language plus Git** — TypeScript or Python for most new
   frameworks, Java for many enterprise ones. See the
   [Java](/cheatsheets/java), [Python](/cheatsheets/python) and
   [Git](/cheatsheets/git) cheat sheets.
5. **CI/CD** (Continuous Integration / Continuous Delivery) — tests only
   protect a team when they run automatically on every change.
6. **Clear written communication** — reports, risk notes and release
   sign-offs are what the client actually reads.

---

## 5. The pages in this playbook {#pages}

| # | Page | Covers these services |
|---|---|---|
| 1 | This overview | The map |
| 2 | [Engagement lifecycle and consulting](./engagement-lifecycle-and-consulting.md) | Discovery, QA audit, QA consulting, test strategy, reporting |
| 3 | [Manual and functional testing](./manual-and-functional-testing.md) | Manual, functional, UI, regression, exploratory, acceptance, integration, compatibility, localization |
| 4 | [Automation framework implementation](./automation-framework-implementation.md) | Test automation (a full, working framework) |
| 5 | [Automation consulting and strategy](./automation-consulting-and-strategy.md) | Automation consulting, tool selection, migration, ROI |
| 6 | [API testing](./api-testing.md) | API functional, contract, security and performance testing |
| 7 | [Web, mobile and desktop testing](./web-mobile-desktop-testing.md) | Web, mobile, iOS, Android, desktop |
| 8 | [Performance testing](./performance-testing.md) | Load, stress, soak, spike, scalability |
| 9 | [Security testing](./security-testing.md) | Security testing, penetration testing, cybersecurity support |
| 10 | [Accessibility testing](./accessibility-testing.md) | WCAG audits, EAA/ADA compliance |
| 11 | [AI product and LLM testing](./ai-product-and-llm-testing.md) | AI/LLM testing, AI-augmented testing |
| 12 | [Industry testing playbooks](./industry-testing-playbooks.md) | 10 industries |
| 13 | [QA management, teams and hiring](./qa-management-teams-and-hiring.md) | QA management, dedicated team, hiring, outstaffing |
| 14 | [Roadmap and portfolio projects](./roadmap-and-portfolio-projects.md) | The learning order, milestones and certifications |

---

## Words you'll meet {#glossary}

| Word | Meaning |
|---|---|
| **QA (Quality Assurance)** | Work that prevents defects: process, reviews, standards. Often used to mean all testing work. |
| **QC (Quality Control)** | Work that finds defects in the product: testing itself. |
| **SDET** | Software Development Engineer in Test — a developer who builds test tooling and frameworks. |
| **Regression** | Something that used to work and is now broken by a change. |
| **Coverage matrix** | A table that maps requirements or risks to the tests that check them. |
| **PoC (Proof of Concept)** | A small working version that proves an approach fits before full build. |
| **SLO (Service Level Objective)** | A target, for example "95% of requests under 500 ms". |
| **Outstaffing** | The engineer works for the client day to day but stays employed by the vendor. |
| **Shift-left** | Testing earlier in development — in requirements, code review and unit tests. |
| **Triage** | Deciding a bug's priority, owner and fix timing. |

**Next:** [Engagement lifecycle and consulting →](./engagement-lifecycle-and-consulting.md)
