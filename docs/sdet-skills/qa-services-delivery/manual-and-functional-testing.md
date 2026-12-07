---
title: "Manual and Functional Testing: Every Testing Type"
description: "How to deliver manual testing as a service — test design techniques, test cases, exploratory charters, bug reports, and how to run functional, UI, regression, acceptance, integration, compatibility and localization testing."
sidebar_position: 3
level: beginner
tags: [qa, manual-testing, functional-testing, exploratory-testing, regression-testing]
---

# Manual and Functional Testing — Every Testing Type

Manual testing is the base of every QA service. Automation, performance and
security testing all start from the same skill: deciding *what* to test and
describing *what went wrong* clearly. This page covers that skill and then
each testing type a QA company sells.

:::tip How to use this page

Learn sections 1–3 first — test design, test cases and bug reports. They
are used on every page after this one. Then read the testing types in any
order. Practise everything on [Sauce Demo](https://www.saucedemo.com) (a
free practice shop; log in as `standard_user` / `secret_sauce`).

:::

<LevelBadge level="beginner" />

<KeyTakeaways title="After this page you can">

- Design tests with equivalence classes, boundary values, decision tables and state transitions
- Write test cases and checklists that another tester can run
- Write a bug report a developer can fix without asking you anything
- Plan and run each of the eight common testing types

</KeyTakeaways>

---

## Contents {#contents}

- [1. Test design techniques](#test-design)
- [2. Test cases and checklists](#test-cases)
- [3. Bug reports](#bug-reports)
- [4. Functional testing](#functional)
- [5. UI / GUI testing](#ui)
- [6. Regression testing](#regression)
- [7. Exploratory testing](#exploratory)
- [8. Acceptance testing (UAT)](#acceptance)
- [9. Integration testing](#integration)
- [10. Compatibility testing](#compatibility)
- [11. Localization testing](#localization)
- [12. When to test manually vs automate](#manual-vs-automated)
- [Words you'll meet](#glossary)

---

## 1. Test design techniques {#test-design}

**In short:** test design techniques let you pick a small set of tests that
still find most bugs, instead of trying every possible input.

### Equivalence partitioning

Split inputs into groups the system should treat the same way. Test one
value from each group.

A "quantity" field accepts 1–10:

| Group | Example value | Expected |
|---|---|---|
| Below range | 0 | Error |
| In range | 5 | Accepted |
| Above range | 11 | Error |
| Not a number | "abc" | Error |
| Empty | "" | Error |

### Boundary value analysis

Bugs cluster at the edges. For a range 1–10 test **0, 1, 2, 9, 10, 11**.

### Decision tables

Use when several conditions combine. Example: free shipping rules.

| Member? | Order ≥ ₹999? | Promo code? | Free shipping? |
|---|---|---|---|
| Yes | Yes | — | Yes |
| Yes | No | — | Yes |
| No | Yes | — | Yes |
| No | No | FREESHIP | Yes |
| No | No | none | No |

Each row is one test case.

### State transition testing

Use when an object moves through states. Test every allowed move *and* some
forbidden ones.

```text
 Created ──pay──▶ Paid ──ship──▶ Shipped ──deliver──▶ Delivered
    │               │
    └──cancel──▶ Cancelled ◀──cancel──┘       (cancel after Shipped = forbidden)
```

### Risk-based testing

Score each feature by **impact × likelihood** and spend time in that order.
Payment and login usually come first; the "About us" page comes last.

### Pairwise testing

When many settings combine (browser × OS × language × role), test every
*pair* of values instead of every combination. Tools like PICT generate the
set. It cuts hundreds of combinations to a few dozen.

**Try it:** a password must be 8–64 characters with one digit. Write the
equivalence groups and boundary values. You should get at least eight tests.

---

## 2. Test cases and checklists {#test-cases}

**In short:** write detailed test cases for risky or regulated flows, and
short checklists for everything else — both must be runnable by someone else.

### Test case template

```text
ID:            TC-CHK-004
Title:         Checkout succeeds with one item and valid customer details
Priority:      P0
Preconditions: Logged in as standard_user; cart is empty
Steps:
  1. Add "Sauce Labs Backpack" to the cart
  2. Open the cart and click Checkout
  3. Enter First name "Asha", Last name "Rao", Postal code "560001"; click Continue
  4. Click Finish
Expected:
  - Step 2: cart shows 1 item, "Sauce Labs Backpack", $29.99
  - Step 4: page shows "Thank you for your order!"; cart badge is gone
Test data:     standard_user / secret_sauce
```

### Checklist (for experienced testers)

```text
Checkout — smoke checklist
[ ] Add 1 item, check cart badge = 1
[ ] Remove item from cart page
[ ] Checkout with all fields empty → 3 clear errors
[ ] Checkout happy path → confirmation page
[ ] Back button after Finish does not re-submit the order
```

**Tools:** TestRail, Zephyr, Xray (inside Jira), Qase. Small teams often use a
spreadsheet or Markdown in Git first.

---

## 3. Bug reports {#bug-reports}

**In short:** a good bug report lets a developer reproduce the bug on the
first try — one bug per report, exact steps, expected vs actual, evidence.

```text
Title:        [Checkout] Order confirmed with empty postal code on Firefox 131
Environment:  staging, build 2.8.1, Firefox 131 on Windows 11, user standard_user
Severity:     Major        Priority: (set in triage)
Steps:
  1. Log in, add any item, open cart, click Checkout
  2. Fill First name and Last name, leave Postal code empty
  3. Click Continue, then Finish
Expected:     Error "Postal Code is required" on step 3; order not placed
Actual:       Order confirmation page shown; order ID 10442 created
Frequency:    5/5 tries on Firefox; 0/5 on Chrome
Evidence:     screen recording, HAR file, console log attached
Notes:        Chrome shows the error correctly — possibly browser-specific validation
```

Rules that make reports useful:

- **Title = where + what + when.** Someone should know the bug from the title alone.
- **Exact data.** Not "some user" — which user, which item.
- **Evidence.** Screenshots, a video, the HAR file (a recording of all network
  requests, exported from DevTools), console errors.
- **Isolate.** Does it happen on other browsers, other users, the previous build?

**Try it:** on Sauce Demo, log in as `problem_user` (same password). Find
one bug and write a full report using the template above.

---

## 4. Functional testing {#functional}

**In short:** functional testing checks that each feature does what the
requirement says — correct output for valid input, clear errors for invalid input.

**How to deliver it:**

1. Read the requirement or user story; list acceptance criteria.
2. Apply the [test design techniques](#test-design) to each criterion.
3. Cover positive (valid), negative (invalid) and edge cases.
4. Check side effects: emails sent, database rows, audit logs, analytics events.
5. Record results against the [coverage matrix](./engagement-lifecycle-and-consulting.md#coverage-matrix).

---

## 5. UI / GUI testing {#ui}

**In short:** UI testing checks that the screen looks and behaves right —
layout, text, states, responsiveness — not only that the feature works.

| Check | Example |
|---|---|
| Layout | Nothing overlaps at 320 px, 768 px, 1440 px widths |
| States | Buttons have hover, focus, disabled and loading states |
| Text | No cut-off labels, correct spelling, consistent capitalisation |
| Forms | Error messages next to the field, focus moves to first error |
| Design match | Matches Figma: spacing, colours, fonts |
| Feedback | Every action shows a result: toast, spinner, redirect |

**Automation option:** visual regression tools (Playwright `toHaveScreenshot`,
Percy, Applitools) compare screenshots against an approved baseline.

---

## 6. Regression testing {#regression}

**In short:** regression testing re-checks what used to work after every
change; it is the first thing to automate because it repeats every release.

**How to build a regression suite:**

1. Start from P0/P1 rows of the coverage matrix.
2. Add a test for every production bug ("this must never happen again").
3. Split into tiers:

| Tier | Size | When it runs |
|---|---|---|
| **Smoke** | 10–30 checks, minutes | Every build / pull request |
| **Core regression** | P0 + P1 flows | Nightly and before release |
| **Full regression** | Everything | Before major releases |

4. Review the suite every quarter — delete tests that never fail and test
   nothing important.

---

## 7. Exploratory testing {#exploratory}

**In short:** exploratory testing is structured freedom — a time-boxed session
with a mission (a *charter*), where you learn and test at the same time.

### Charter template (session-based test management)

```text
CHARTER:  Explore promo codes with different cart contents
          to discover pricing and validation bugs
TIME BOX: 60 minutes
TESTER:   Asha
AREAS:    cart, checkout overview, order total
NOTES:    (what you tried, what you saw)
BUGS:     (IDs)
QUESTIONS:(things to ask the product owner)
```

### Heuristics to guide a session

- **Boundaries:** zero, one, many, maximum.
- **Interruptions:** refresh, back button, lose network, two tabs.
- **Data:** long names, emoji, SQL-like text (`' OR 1=1 --`), other languages.
- **Order:** do steps in an unusual order.
- **Users:** different roles, new vs returning user.

**Try it:** run a 30-minute session on Sauce Demo with the charter "Explore
sorting and the cart to find state bugs". Log notes, bugs and questions.

---

## 8. Acceptance testing (UAT) {#acceptance}

**In short:** acceptance testing checks the product against business needs,
usually with or by the client's users, before they accept the release.

**What QA delivers:**

- UAT scenarios written in business language ("A returning customer
  re-orders last week's basket").
- A UAT environment with realistic data.
- Support for business users during the UAT window: triage and fast retests.
- A sign-off record: who accepted what, with which known issues.

**BDD** (Behaviour-Driven Development) writes acceptance criteria as
Given/When/Then scenarios that can later be automated. See the
[Cucumber and BDD guide](/docs/sdet-skills/cucumber-bdd/cucumber-bdd-guide).

---

## 9. Integration testing {#integration}

**In short:** integration testing checks that parts work together — your
services, databases, queues and third-party systems like payments or email.

| Integration | What to test |
|---|---|
| Payment provider | Success, decline, timeout, 3-D Secure, refunds, webhooks arriving twice |
| Email/SMS | Sent once, correct content, links work, unsubscribe |
| Internal services | Data passed correctly, errors handled, retries don't duplicate |
| Database | Data saved and read back correctly, transactions roll back on failure |

Use sandboxes (test modes) of third-party providers. When a sandbox is
missing, use a **mock** or **service virtualization** (a fake service that
returns planned responses, for example WireMock).

---

## 10. Compatibility testing {#compatibility}

**In short:** compatibility testing checks the product on the browsers,
devices, OS versions and screen sizes the real users have.

**Build the matrix from data, not guesses:**

1. Get the client's analytics (browser, OS, device share).
2. Cover the combinations that make up most of the traffic (for example the top 90%).
3. Add the oldest version the client officially supports.
4. Use real devices for the top few, cloud devices (BrowserStack, Sauce Labs,
   LambdaTest) for the rest.

| Browser | Versions | OS |
|---|---|---|
| Chrome | Latest, latest − 1 | Windows 11, macOS, Android |
| Safari | Latest, latest − 1 | macOS, iOS |
| Edge | Latest | Windows 11 |
| Firefox | Latest | Windows 11 |

---

## 11. Localization testing {#localization}

**In short:** localization testing checks the product in each language and
region — text, formats, layout and cultural fit, not only translation.

| Check | Example problem |
|---|---|
| Text expansion | German labels are often much longer than English and get cut off |
| Right-to-left | Arabic/Hebrew: layout, icons and arrows must mirror |
| Formats | Dates (`10/03` = 10 March or 3 October?), numbers (`1.000,50`), currency |
| Encoding | Characters like `ü`, `ñ`, `中文`, emoji display and save correctly |
| Untranslated text | English strings left inside a French screen |
| Culture | Colours, images, names, address formats, legal text per country |

**Pseudo-localization** is a cheap first step: replace text with
accented, longer versions (`[Ŝéţţîñĝš ~~~]`) to find hard-coded strings and
layout breaks before real translations exist.

---

## 12. When to test manually vs automate {#manual-vs-automated}

**In short:** automate what repeats and is stable; test manually what is new,
changing, visual, or needs human judgement.

| Manual is better | Automation is better |
|---|---|
| New features still changing | Stable regression flows |
| Exploratory and usability testing | Smoke checks on every build |
| One-off checks | Many data combinations |
| Visual judgement, "does this feel right?" | API and contract checks |
| Complex setups used once (hardware, real payments) | Cross-browser runs of the same flow |

**Next:** [Automation framework implementation →](./automation-framework-implementation.md)

---

## Words you'll meet {#glossary}

| Word | Meaning |
|---|---|
| **Charter** | The mission of one exploratory session. |
| **HAR file** | HTTP Archive — a file of every network request a page made. |
| **Mock** | A fake component that returns planned responses in tests. |
| **Pairwise** | Testing all pairs of values rather than all combinations. |
| **UAT** | User Acceptance Testing — the client's users confirm it meets their needs. |
| **Baseline** | The approved screenshot or result new runs are compared against. |
