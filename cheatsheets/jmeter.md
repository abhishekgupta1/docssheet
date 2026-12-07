---
title: "JMeter Cheat Sheet"
description: "A beginner-to-advanced reference for JMeter — test plan structure, thread groups, load test types, correlation, key metrics, distributed testing, and CI execution."
level: intermediate
tags: [jmeter, sdet, performance-testing, cheat-sheet]
hide_table_of_contents: true
image: /img/social/jmeter.png
---

# JMeter cheatsheet

Learn JMeter step by step, from your first test plan to running load tests in
CI. Each section has three parts:

- **In short** — the idea in one sentence.
- **Example** — code with a comment on what each line does.
- **Try it** — a tiny exercise to check you understood.

Want the longer story behind a topic? The [complete guide](/docs/sdet-skills/jmeter/jmeter-guide)
walks through it in more depth, including distributed testing, metrics, and interview Q&A.

<a class="topic-crosslink" href="/docs/sdet-skills/jmeter/jmeter-guide">📖 Full guide: JMeter →</a>

<LevelBadge level="intermediate" />

:::tip How to use this page
Go through **Part 1** in order. Move to **Part 2** once you can build a small
test plan, and to **Part 3** when you need to run tests in CI or across several
machines. Type the examples yourself instead of copying them.

:::

## Contents {#contents}

**[Part 1 — Beginner](#part-1)**:
[What JMeter is](#what-is-jmeter) ·
[Test plan structure](#test-plan) ·
[Thread group config](#thread-group) ·
[Types of load testing](#load-types)

**[Part 2 — Core](#part-2)**:
[Correlation & parameterization](#correlation) ·
[Key metrics](#metrics) ·
[Common mistakes](#gotchas)

**[Part 3 — Advanced](#part-3)**:
[Non-GUI mode for CI](#non-gui) ·
[Distributed (remote) testing](#distributed)

## Part 1 — Beginner {#part-1}

<div class="cheat-sheet cheat-sheet--sdet cheat-sheet--stack">

<div class="cheat-card">

#### 1. What JMeter is {#what-is-jmeter}

**In short:** Apache JMeter is a tool for performance testing. It sends many
requests at once to see how a system behaves under load.

You build a test plan, choose how many virtual users run it, and read the
results from listeners and reports. The sections below follow that order.

**Try it:** say in one sentence what a "virtual user" is. (Answer: one
concurrent thread running your test plan.)

</div>

<div class="cheat-card">

#### 2. Test plan structure {#test-plan}

**In short:** a test plan is a tree. The thread group sits under the plan, and
everything else sits under the thread group.

```text
Test Plan
 └─ Thread Group
     ├─ HTTP Request Sampler
     ├─ Assertions (Response, Duration)
     ├─ Listeners (View Results Tree, Summary Report)
     └─ Config Elements (CSV Data Set, HTTP Header Manager)
```

**Try it:** point at the element in this tree that sends a request. (Answer:
the HTTP Request Sampler.)

</div>

<div class="cheat-card">

#### 3. Thread group config {#thread-group}

**In short:** the thread group decides how many users run and how fast they
start.

| Field | Meaning |
|---|---|
| Threads | concurrent virtual users |
| Ramp-up | seconds to start all threads |
| Loop count | iterations per thread |

**Try it:** set 10 threads, a ramp-up of 5 seconds, and a loop count of 3.

</div>

<div class="cheat-card">

#### 4. Types of load testing {#load-types}

**In short:** the type of test depends on the question you want answered.

| Type | Goal |
|---|---|
| Load | expected traffic, verify SLAs |
| Stress | push past capacity, find breaking point |
| Spike | sudden traffic burst |
| Soak | sustained load over hours — finds leaks |

**Try it:** pick the type you would use to check for a memory leak. (Answer:
soak.)

</div>

</div>

## Part 2 — Core {#part-2}

<div class="cheat-sheet cheat-sheet--sdet cheat-sheet--stack">

<div class="cheat-card">

#### 5. Correlation & parameterization {#correlation}

**In short:** parameterization feeds different data into each user, and
correlation captures values the server generates and reuses them.

```text
CSV Data Set Config → ${username}, ${password}            # test data read from a file, one row per user
Regular Expression Extractor → capture sessionId from response   # pull a dynamic value out of a response
${sessionId} → reused in next request                     # send it back in the next request
```

Correlation replays dynamic values (tokens, IDs) that change per session.

**Try it:** name one value in your own app that would need correlation.

</div>

<div class="cheat-card">

#### 6. Key metrics {#metrics}

**In short:** read tail latency and error rate, not just the average.

- **Throughput** — requests/sec the system sustains.
- **Latency** vs **response time** — latency excludes time to read the full response.
- **Error %** — failed requests under load.
- **90th/95th/99th percentile** — tail latency, more meaningful than average.

**Try it:** explain why the 99th percentile can look bad when the average looks
fine.

</div>

<div class="cheat-card">

#### 7. Common mistakes {#gotchas}

**In short:** these mistakes make load test results misleading.

| Mistake | Why it hurts |
|---|---|
| Running from a resource-starved laptop instead of a dedicated load generator | The generator becomes the bottleneck |
| Ignoring think-time | Unrealistic hammering instead of real user pacing |
| Not correlating dynamic tokens | Replays fail silently after session 1 |

**Try it:** check whether your plan includes any pause between requests.

</div>

</div>

## Part 3 — Advanced {#part-3}

<div class="cheat-sheet cheat-sheet--sdet cheat-sheet--stack">

<div class="cheat-card">

#### 8. Non-GUI mode for CI {#non-gui}

**In short:** run load tests from the command line, not the GUI.

```bash
# -n = non-GUI, -t = test plan, -l = results file, -e -o = generate an HTML report in report/
jmeter -n -t plan.jmx -l results.jtl -e -o report/
```

Always run load tests non-GUI. The GUI itself consumes resources and skews results.

**Try it:** run a small plan this way and open the report folder.

</div>

<div class="cheat-card">

#### 9. Distributed (remote) testing {#distributed}

**In short:** a controller drives several worker machines to generate more load
than one machine can.

```bash
# on each worker
jmeter-server
# on the controller: run non-GUI, using workers worker1 and worker2, and write results
jmeter -n -t plan.jmx -R worker1,worker2 -l results.jtl
```

**Try it:** write the controller command for a third worker named `worker3`.

</div>

</div>
