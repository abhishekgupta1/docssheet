---
title: "Test Automation Tooling Landscape Cheat Sheet"
description: "A beginner-to-advanced reference for the test automation tooling landscape — pyramid layers, tool-by-tool comparisons, and heuristics for choosing a stack."
tags: [test-automation, sdet, tooling, cheat-sheet]
hide_table_of_contents: true
image: /img/social/test-automation-tooling-landscape.png
---

# Test automation tooling landscape cheatsheet

Learn the tooling landscape step by step, from the test pyramid to choosing a
stack for your team. Each section has three parts:

- **In short** — the idea in one sentence.
- **Example** — a diagram, table, or list of tools.
- **Try it** — a tiny exercise to check you understood.

Want the longer story behind a topic? The [complete guide](/docs/sdet-skills/test-automation-tooling-landscape/test-automation-tools-technology-landscape)
gives the full tool-by-tool breakdown across every layer.

<a class="topic-crosslink" href="/docs/sdet-skills/test-automation-tooling-landscape/test-automation-tools-technology-landscape">📖 Full guide: Tooling Landscape →</a>

:::tip How to use this page
This is a comparison sheet, so there is no code to type. Read **Part 1** to
learn which layers exist. Use **Part 2** as a lookup when you compare tools for
one layer. Read **Part 3** when you are choosing a stack. After that, try the
exercises at the end.

:::

## Contents {#contents}

**[Part 1 — Beginner](#part-1)**:
[The modern pyramid](#pyramid) ·
[Unit testing by language](#unit-testing) ·
[API & backend](#api-backend)

**[Part 2 — Core](#part-2)**:
[Web UI / E2E — pick one](#web-ui) ·
[Mobile](#mobile) ·
[Performance](#performance) ·
[Visual & accessibility](#visual-a11y) ·
[Common mistakes](#gotchas)

**[Part 3 — Advanced](#part-3)**:
[Security testing categories](#security) ·
[Chaos & resilience](#chaos) ·
[Choosing a stack: heuristics](#heuristics)

## Part 1 — Beginner {#part-1}

<div class="cheat-sheet cheat-sheet--sdet cheat-sheet--stack">

<div class="cheat-card">

#### 1. The modern pyramid {#pyramid}

**In short:** have many fast, cheap tests at the bottom and few slow ones at
the top.

```text
        E2E / UI  (few, slow, high confidence)
      Integration / Contract
   Component            API
Unit  (many, fast, cheap)
```

The expanded pyramid adds contract, API, and observability-driven layers
between unit and full E2E — not just "more UI tests."

**Try it:** say which layer has the most tests and which has the fewest.

</div>

<div class="cheat-card">

#### 2. Unit testing by language {#unit-testing}

**In short:** each language has its usual unit test framework.

| Language | Frameworks |
|---|---|
| JS/TS | Jest, Vitest |
| Python | pytest |
| Java | JUnit 5, TestNG |
| .NET | xUnit, NUnit |

**Try it:** name the unit test framework for the language you use.

</div>

<div class="cheat-card">

#### 3. API & backend {#api-backend}

**In short:** API and contract tests catch backend problems below the UI.

- REST: Rest Assured (Java), Postman/Newman, `requests` (Python).
- Contract testing: Pact — catches breaking changes between services before deploy.
- Testcontainers — spin up real dependencies (DB, queue) in Docker for integration tests instead of mocking everything.

**Try it:** pick one REST tool that matches your language.

</div>

</div>

## Part 2 — Core {#part-2}

<div class="cheat-sheet cheat-sheet--sdet cheat-sheet--stack">

<div class="cheat-card">

#### 4. Web UI / E2E — pick one {#web-ui}

**In short:** choose one browser tool, not several.

| Tool | Best for |
|---|---|
| Playwright | modern, multi-browser, fastest-growing |
| Selenium | broadest ecosystem, legacy support |
| Cypress | JS-only, great DX, single-tab limits |
| WebdriverIO | flexible, plugin-heavy |

**Try it:** pick one tool for a JS-only team and give one reason.

</div>

<div class="cheat-card">

#### 5. Mobile {#mobile}

**In short:** the choice is between cross-platform and platform-native tools.

| Tool | Best for |
|---|---|
| Appium | cross-platform, mature |
| Maestro | fast, YAML-based, simpler setup |
| Native (Espresso/XCUITest) | fastest, platform-locked |

**Try it:** say which tool you would use for an app on both iOS and Android.

</div>

<div class="cheat-card">

#### 6. Performance {#performance}

**In short:** pick a load tool by how your team writes and runs tests.

| Tool | Best for |
|---|---|
| k6 | code-first, CI-native, modern |
| JMeter | GUI + mature ecosystem, steeper CI setup |
| Gatling | Scala DSL, detailed reports |
| Locust | Python, simple distributed load |

**Try it:** pick the tool that fits a Python team.

</div>

<div class="cheat-card">

#### 7. Visual & accessibility {#visual-a11y}

**In short:** separate tools check how a page looks and whether it is
accessible.

- Visual regression: Percy, Chromatic, Playwright's `toHaveScreenshot`.
- Accessibility: axe-core (integrates directly with Playwright/Selenium), Lighthouse for audits.

**Try it:** name one tool for each of the two checks.

</div>

<div class="cheat-card">

#### 8. Common mistakes {#gotchas}

**In short:** these choices cause trouble most often.

| Mistake | Why it hurts | Fix |
|---|---|---|
| Adding only more UI tests | The pyramid also needs contract, API, and observability-driven layers | Fill the layers between unit and E2E |
| Mocking everything in integration tests | Mocks only check your own assumptions | Use real dependencies in Docker (Testcontainers) |
| Running a scanner and calling it done | Coverage is unclear | Map coverage to the OWASP Top 10 |

</div>

</div>

## Part 3 — Advanced {#part-3}

<div class="cheat-sheet cheat-sheet--sdet cheat-sheet--stack">

<div class="cheat-card">

#### 9. Security testing categories {#security}

**In short:** three categories of scanning cover code, running apps, and
dependencies.

- SAST — scans source code for known vulnerability patterns.
- DAST — attacks a running app (OWASP ZAP, Burp).
- SCA — scans dependencies for known CVEs (Snyk, Dependabot).
- Map coverage to the OWASP Top 10, not just "run a scanner."

**Try it:** say which category finds a vulnerable library version.

</div>

<div class="cheat-card">

#### 10. Chaos & resilience {#chaos}

**In short:** break things on purpose to check the system fails safely.

Tools: Chaos Monkey, Gremlin, Litmus (Kubernetes-native). Inject failure
(latency, pod kills, network partition) deliberately to verify the system
degrades gracefully instead of cascading.

**Try it:** name one failure you would inject and what you expect to happen.

</div>

<div class="cheat-card">

#### 11. Choosing a stack: heuristics {#heuristics}

**In short:** match tools to your team and build the cheaper layers first.

- Match tooling to team language — Java shop → Java-first tools (Rest Assured, Selenium, TestNG).
- Prefer code-first tools once the team outgrows GUI-driven ones (JMeter → k6, Postman → Rest Assured).
- New service → build the contract/API layer before UI E2E; it's cheaper to maintain and catches more bugs per test.

**Try it:** apply the three rules to your own team and write down the result.

</div>

</div>

<Exercises>

<Exercises.Task title="Pick one tool per layer for a real product" level="intermediate" stretch="Say which single layer you would invest in first and why.">

A shop has a web front end, a mobile app, a Java REST API, and a Postgres database, and it expects sharp traffic spikes. Choose one primary tool for each layer from this sheet (web UI, mobile, API, unit, performance) and one way to handle the database in integration tests. Write one sentence per choice tying it to this product.

**Done when:** every layer has exactly one primary tool with a product-specific reason, the boundary between the services is covered by contract testing, the database is handled with a real containerized instance instead of mocks, and your performance tool is one you could run in CI.

</Exercises.Task>

<Exercises.Task title="Fail a build with a k6 threshold" level="advanced">

This needs Docker and an HTTP endpoint you control (the small server from the Postman guide's exercise works, on port 4010). Save this as `load.js`:

```js
import http from 'k6/http';
import { check } from 'k6';

export const options = {
  vus: 5,
  duration: '5s',
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<500'],
  },
};

export default function () {
  const res = http.post(
    'http://host.docker.internal:4010/login',
    JSON.stringify({ username: 'validuser', password: 'correctpass' }),
    { headers: { 'Content-Type': 'application/json' } },
  );
  check(res, { 'status is 200': (r) => r.status === 200 });
}
```

```bash
docker run --rm -i grafana/k6 run - < load.js
echo "exit code: $?"
```

On Linux, add `--add-host=host.docker.internal:host-gateway` to the `docker run` command. Run it once with the server up and once with the server stopped.

**Done when:** the first run passes both thresholds and exits `0`, the second fails the `http_req_failed` threshold and exits `99`, and you can explain why the latency threshold can still pass when every request fails.

</Exercises.Task>

</Exercises>

<CaseStudy title="Everything mocked, and the real database disagreed">

<CaseStudy.Context>

*Illustrative scenario.* A team's integration tests replace the database layer with mocks so they run fast. The suite is green and trusted.

</CaseStudy.Context>

<CaseStudy.WhatHappened>

A change relied on a database constraint and a query behaviour that the mocks did not reproduce. It passed every test and then failed against the real Postgres in a shared environment. The mocks had only ever verified the team's own assumptions about the database.

</CaseStudy.WhatHappened>

<CaseStudy.Lesson>

For integration tests, start real dependencies such as the database or a queue in containers, and keep mocks for the layers where behaviour genuinely does not matter. The extra seconds buy tests that can actually disagree with your assumptions.

</CaseStudy.Lesson>

</CaseStudy>

<AISpark>

- Describe your stack to an assistant and ask for a tool per layer with trade-offs, then check each recommendation against this sheet and your team's skills before adopting anything.
- Ask it to draft a Pact contract between two services, and verify it by breaking a field on the provider side and watching the contract test fail.
- Have it map your current tests onto the pyramid layers and point out the thinnest layer, then confirm by counting the tests yourself.

</AISpark>
