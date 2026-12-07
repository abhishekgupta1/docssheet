---
title: "Chaos Engineering Cheat Sheet"
description: "A beginner-to-advanced reference for chaos engineering — steady state, the experiment lifecycle, failure injection types, tools, blast-radius control, and game days."
level: advanced
tags: [chaos-engineering, sre, cheat-sheet]
hide_table_of_contents: true
image: /img/social/chaos-engineering.png
---

# Chaos engineering cheatsheet

Learn chaos engineering step by step, from defining "normal" to running team
game days. Each section has three parts:

- **In short** — the idea in one sentence.
- **Example** — a snippet, list, or table that shows it.
- **Try it** — a tiny exercise to check you understood.

Want the longer story behind a topic? The [complete guide](/docs/sre-skills/chaos-engineering/chaos-engineering-guide)
has worked LitmusChaos and AWS FIS examples and game-day facilitation.

<a class="topic-crosslink" href="/docs/sre-skills/chaos-engineering/chaos-engineering-guide">📖 Full guide: Chaos Engineering →</a>

<LevelBadge level="advanced" />

:::tip How to use this page
Read **Part 1** in order to learn the basic loop: define normal, break
something, observe. Use **Part 2** when you plan a real experiment. Part 3
covers game days. Write the steady-state metric for one of your own services
as you read.

:::

## Contents {#contents}

**[Part 1 — Beginner](#part-1)**:
[What chaos engineering is](#what-is-chaos) ·
[Steady-state hypothesis](#steady-state) ·
[Lifecycle](#lifecycle)

**[Part 2 — Core](#part-2)**:
[Failure injection types](#failure-types) ·
[Tools](#tools) ·
[Blast-radius control](#blast-radius) ·
[Common mistakes](#gotchas)

**[Part 3 — Advanced](#part-3)**:
[Game days](#game-days)

## Part 1 — Beginner {#part-1}

<div class="cheat-sheet cheat-sheet--sre cheat-sheet--stack">

<div class="cheat-card">

#### 1. What chaos engineering is {#what-is-chaos}

**In short:** chaos engineering means injecting controlled failure into a system
to learn how it behaves, and it is an ongoing practice, not a one-time event.

Each experiment compares the system against a measurable "normal". You either
confirm it holds steady, or you learn something real about how it fails.

**Try it:** name one service you run and one failure you would like to know it
survives.

</div>

<div class="cheat-card">

#### 2. Steady-state hypothesis {#steady-state}

**In short:** define a measurable "normal" before you inject any failure.

Pick metrics such as p99 latency or error rate. The experiment succeeds if the
system holds steady state, or fails safely and you learned something real.
Without a baseline you cannot tell whether the experiment "failed".

**Try it:** write one sentence for a service, such as "p99 latency stays under X
and the error rate stays under Y", using your own numbers.

</div>

<div class="cheat-card">

#### 3. Lifecycle {#lifecycle}

**In short:** every experiment follows the same loop, from steady state to a fix
or a wider test.

```text
Define steady state → Hypothesize → Inject failure →
Observe → Compare to hypothesis → Fix or scale up blast radius
```

**Try it:** write your sentence from card 2 as the first step, then fill in the
other five for one failure.

</div>

</div>

## Part 2 — Core {#part-2}

<div class="cheat-sheet cheat-sheet--sre cheat-sheet--stack">

<div class="cheat-card">

#### 4. Failure injection types {#failure-types}

**In short:** there are a handful of standard ways to break a system on purpose.

- Instance/pod termination
- Network latency / packet loss / partition
- Resource exhaustion (CPU, memory, disk)
- Dependency failure (DB down, API 5xx)
- Clock skew / time travel

**Try it:** pick one type from the list for the service in card 2 and say which
steady-state metric you expect to move.

</div>

<div class="cheat-card">

#### 5. Tools {#tools}

**In short:** pick a tool by where your system runs.

| Tool | Best for |
|---|---|
| Chaos Monkey | random instance termination, AWS/cloud |
| Gremlin | commercial, host/container/k8s, large attack library |
| LitmusChaos | CNCF, Kubernetes-native, CRD-based experiments |
| Chaos Mesh | CNCF, Kubernetes-native, strong network/IO chaos |
| AWS FIS | AWS-native, IAM-scoped, CloudWatch stop conditions |

**Try it:** choose a tool from the table for your platform and note why.

</div>

<div class="cheat-card">

#### 6. Blast-radius control {#blast-radius}

**In short:** limit how much an experiment can hurt, and make it instantly
abortable.

- Start in staging, then a single low-traffic prod instance.
- Always define a stop condition tied to a real metric/alarm.
- Have a kill switch — every experiment must be instantly abortable.

**Try it:** for your planned experiment, write the alarm that would stop it.

</div>

<div class="cheat-card">

#### 7. Common mistakes {#gotchas}

**In short:** most failed chaos programs skip the same few basics.

| Mistake | Why it hurts |
|---|---|
| No steady-state baseline | You can't tell if the experiment "failed" |
| Running in prod before staging is solid | Real users take the damage |
| No stop condition, or no one able to abort quickly | A small test becomes an outage |
| Treating chaos engineering as a one-time event | It must be an ongoing practice |

**Try it:** check your planned experiment against each row.

</div>

</div>

## Part 3 — Advanced {#part-3}

<div class="cheat-sheet cheat-sheet--sre cheat-sheet--stack">

<div class="cheat-card">

#### 8. Game days {#game-days}

**In short:** a game day is a scheduled, team-wide chaos exercise.

Its purpose is to validate runbooks and on-call muscle memory under a
controlled failure, not just to test the system.

**Try it:** list which runbook you would want to exercise first in a game day.

</div>

</div>
