---
title: "QA Management, Dedicated Teams and Hiring"
description: "How to deliver QA management, dedicated QA teams, QA hiring and outstaffing — process governance, metrics and dashboards, defect triage, team models, onboarding, skills matrices and a hiring loop for QA engineers."
sidebar_position: 13
level: advanced
tags: [qa, qa-management, team-building, hiring, metrics, leadership]
---

# QA Management, Dedicated Teams and Hiring

The last group of services is about **people and process**, not test
techniques: running QA for a client (QA management), providing a whole team
(dedicated QA team), and finding engineers (hiring, recruitment, outstaffing).
These are what QA leads and managers deliver.

:::tip How to use this page

If you are moving from engineer to lead, read sections 1–3 first — process,
metrics and triage. Sections 4–6 matter when you build or staff teams.

:::

<LevelBadge level="advanced" />

<KeyTakeaways title="After this page you can">

- Set up and govern a QA process: standards, roles, ceremonies
- Choose QA metrics that drive decisions, and avoid vanity metrics
- Run defect triage and release sign-off
- Compare team models: staff augmentation, dedicated team, managed service
- Onboard QA engineers fast and run a fair hiring loop

</KeyTakeaways>

---

## Contents {#contents}

- [1. QA management: what the role owns](#qa-management)
- [2. QA metrics and dashboards](#metrics)
- [3. Defect management and release sign-off](#defects)
- [4. Team models](#dedicated-team)
- [5. Onboarding and knowledge transfer](#onboarding)
- [6. Hiring QA engineers](#hiring)
- [7. Recruitment and outstaffing as a service](#recruitment)
- [Words you'll meet](#glossary)

---

## 1. QA management: what the role owns {#qa-management}

**In short:** a QA manager owns the *system* that produces quality — process,
standards, people, metrics and release decisions — not every test.

| Area | What you own | Output |
|---|---|---|
| Process setup | How testing fits the team's workflow | Process map, Definition of Done, entry/exit criteria |
| Strategy and planning | What gets tested, how, by whom | [Test strategy](./engagement-lifecycle-and-consulting.md#test-strategy), release test plans |
| Standards | How cases, bugs, automation code are written | Templates, style guides, review rules |
| Team | Hiring, onboarding, growth, workload | Skills matrix, onboarding plan |
| Defects | Triage flow and SLAs | Triage meeting, bug dashboards |
| Metrics and reporting | What leadership sees | Weekly QA report, dashboards |
| Improvement | Fixing the process over time | Retrospective actions, quarterly goals |

### The QA management engagement

```text
Discovery ──▶ QA process audit ──▶ Governance design & standards ──▶ Team setup & onboarding ──▶ Ongoing management & reporting
```

The audit step reuses the [seven-area audit](./engagement-lifecycle-and-consulting.md#qa-audit).

### Regular meetings

| Meeting | How often | Purpose |
|---|---|---|
| QA stand-up | Daily | Blockers, today's focus |
| Bug triage | Daily or 2–3× a week | Priority and owner for new bugs |
| Release go/no-go | Each release | Ship decision on evidence |
| QA metrics review | Weekly/monthly | Trends, actions |
| Retrospective | Each sprint/release | Process fixes |

---

## 2. QA metrics and dashboards {#metrics}

**In short:** pick a few metrics that lead to decisions; show trends, not
single numbers; never use metrics to rank individual testers.

| Metric | Answers | Watch out |
|---|---|---|
| **Escaped defects** (found in production, by severity) | Is quality reaching users? | The most important outcome metric |
| **Defect removal efficiency** = bugs found before release ÷ all bugs | How much does testing catch? | Needs production bugs tagged honestly |
| **Mean time to detect / fix** | How fast do we find and fix? | Split by severity |
| **Automation pass rate and flaky rate** | Can we trust automation? | Rising flakiness = maintenance debt |
| **Test cycle time** | How long regression takes | Drives release speed |
| **Requirements coverage** | What's tested vs not | From the coverage matrix |
| **Reopen rate** | Fix quality | High = unclear bugs or rushed fixes |

**Vanity metrics** look busy but don't guide decisions: "number of test
cases", "bugs found per tester". Counting bugs per tester also rewards
splitting one bug into five.

### Weekly QA report (one screen)

```text
QA WEEKLY — week 42 — Product X
Release 2.9: GO WITH RISKS (1 open major: PAY-311 workaround agreed)
Escaped defects (last 4 releases): 5 → 4 → 2 → 1   ▼ improving
Regression: 312 automated (97% pass, 3 flaky → quarantined, owners set), 40 manual
Cycle time: 1.5 days (was 3 days before automation wave P1)
Top risk next sprint: new payment provider — contract tests in progress
Asks: staging DB refresh weekly (blocking data-heavy tests)
```

---

## 3. Defect management and release sign-off {#defects}

**In short:** every bug has an owner and a decision within a set time, and
releases ship on evidence against agreed exit criteria.

### Bug life cycle

```text
New ──▶ Triaged ──▶ In progress ──▶ Fixed ──▶ Verified ──▶ Closed
  │         │                                   │
  ▼         ▼                                   ▼
Rejected  Deferred (with target release)      Reopened ──▶ In progress
```

### Triage SLAs (example — agree with the client)

| Severity | Triage within | Fix target |
|---|---|---|
| Blocker | 1 hour | Hotfix now |
| Critical | Same day | Current release |
| Major | 2 working days | Next release |
| Minor / trivial | Weekly | Backlog |

### Release sign-off checklist

- [ ] Exit criteria from the test strategy met, or exceptions accepted in writing
- [ ] No open blocker/critical bugs without an agreed workaround
- [ ] Regression suite run on the release build; results attached
- [ ] Known issues listed in release notes
- [ ] Rollback plan exists and was tested
- [ ] Monitoring and alerts ready for the new features

---

## 4. Team models {#dedicated-team}

**In short:** clients choose between adding people to their team, getting a
whole dedicated team, or buying an outcome — each changes who manages what.

| Model | Client gets | Who manages daily work | Best for |
|---|---|---|---|
| **Staff augmentation / outstaffing** | Individual engineers who join the client's team | Client | Filling skill gaps fast |
| **Dedicated QA team** | A full team (lead + engineers) working only for the client | Vendor QA lead, with client priorities | Long-term products, complex systems |
| **Managed QA service** | Agreed outcomes (coverage, cycle time, reports) | Vendor | Clients who want QA owned end to end |
| **Project-based** | A fixed scope (audit, framework build, one release) | Vendor | Clear, time-boxed needs |

### When a dedicated team makes sense

- Long-term product with continuous releases.
- Complex domain that takes months to learn — keeping the same people matters.
- Growth plans: the team scales up or down with the roadmap.
- High quality/security stakes: consistent people and process.

### Shaping a dedicated team

| Product situation | Example team shape |
|---|---|
| Web app, early automation | 1 QA lead, 2 manual/exploratory QAs, 1 SDET |
| Web + mobile, mature | 1 QA lead, 2 SDETs, 2 QAs, device lab access |
| Regulated (health/finance) | Add a QA analyst for compliance evidence; security testing on a schedule |

---

## 5. Onboarding and knowledge transfer {#onboarding}

**In short:** a written onboarding plan gets a new QA engineer productive in
days instead of weeks, and protects the client when people change.

### Two-week onboarding plan

| Days | Goal |
|---|---|
| 1–2 | Access to every tool; product demo; read test strategy and coverage matrix |
| 3–5 | Run the smoke checklist and automated suite; shadow a triage meeting; pair-test with a teammate |
| 6–8 | Own a small feature's testing; file first bugs (reviewed by lead) |
| 9–10 | Add or fix one automated test; present what you learned and one improvement idea |

### Knowledge that must be written down

- Product map: main flows, roles, integrations.
- Environments: URLs, how to get data, how to reset.
- How to run and debug the automation.
- Known quirks, workarounds and "don't do this in staging" notes.

---

## 6. Hiring QA engineers {#hiring}

**In short:** define the role with a skills matrix, test real work instead of
trivia, and score every candidate against the same criteria.

### Skills matrix (1 = aware, 3 = independent, 5 = expert/teaches others)

| Skill | QA Engineer | Senior QA / SDET | QA Lead |
|---|---|---|---|
| Test design & risk analysis | 3 | 4 | 5 |
| Bug reporting & communication | 3 | 4 | 5 |
| Automation (language + framework) | 1–2 | 4 | 3 |
| API testing | 2 | 4 | 3 |
| CI/CD | 1 | 3 | 3 |
| Performance / security / a11y | 1 | 2–3 | 2–3 |
| Domain knowledge | 2 | 3 | 4 |
| Planning, metrics, stakeholder management | 1 | 2 | 5 |

### Hiring loop

| Stage | What you test | Format |
|---|---|---|
| 1. Screen | Experience match, communication | 30 min call |
| 2. Practical testing task | Test design + bug reports on a real app | "Test this form/page for 45 minutes; write the top bugs and what you'd test next" |
| 3. Technical (SDET) | Automation design and code | Pair on adding a test to a small framework; discuss design choices |
| 4. Scenario interview | Judgement | "Release is tomorrow, you found a critical bug — what do you do?" |
| 5. Team/values | Collaboration | Meet the team |

Use a **scorecard** with the same criteria for every candidate, filled in
before interviewers discuss — it reduces bias.

---

## 7. Recruitment and outstaffing as a service {#recruitment}

**In short:** recruitment services find and vet candidates for the client;
outstaffing also employs them on the vendor's side while they work for the client.

| Service | What you deliver |
|---|---|
| **IT recruitment** | Shortlist of vetted candidates; client hires them directly (placement fee) |
| **Outstaffing** | Engineer works in the client's team; vendor handles contracts, payroll, equipment, replacement |
| **Recruitment process audit** | Review of the client's hiring funnel, time-to-hire, drop-off points |
| **Recruitment department setup** | Process, tools (ATS), interview training |
| **Market and salary analysis** | Salary bands and candidate availability for a role and location |
| **Employer brand consulting** | How the company presents itself to candidates |

### A typical recruitment timeline (example)

| Days | Step |
|---|---|
| 1 | Role intake: skills matrix, must-haves, salary band, interview process |
| 2–6 | Sourcing: first candidate pipeline |
| 6–20 | Screening, technical assessment, client interviews |
| 20–30 | Offer, notice period, start; replacement guarantee period begins |

Vendors that are strong at QA hiring use their own QA engineers to run the
technical assessment — that is the real value over a general recruiter.

**Next:** [Roadmap and portfolio projects →](./roadmap-and-portfolio-projects.md)

---

## Words you'll meet {#glossary}

| Word | Meaning |
|---|---|
| **Governance** | The rules, roles and meetings that keep a process on track. |
| **Escaped defect** | A bug found in production that testing missed. |
| **Vanity metric** | A number that looks impressive but doesn't guide decisions. |
| **Staff augmentation** | Adding vendor engineers to the client's own team. |
| **Outstaffing** | The engineer works for the client day to day, employed by the vendor. |
| **ATS** | Applicant Tracking System — software for managing candidates. |
| **Scorecard** | A fixed set of criteria each interviewer rates, used for fair comparison. |
