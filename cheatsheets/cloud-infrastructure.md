---
title: "Cloud Infrastructure Cheat Sheet"
description: "A beginner-to-advanced reference for cloud infrastructure — AZs and regions, HA design, load balancing, autoscaling, DR, and cost."
level: intermediate
tags: [cloud-infrastructure, sre, cheat-sheet]
hide_table_of_contents: true
image: /img/social/cloud-infrastructure.png
---

# Cloud infrastructure cheatsheet

Learn cloud infrastructure design step by step, from AZs and regions to disaster
recovery and cost. Each section has three parts:

- **In short** — the idea in one sentence.
- **Example** — a table or snippet that shows the idea.
- **Try it** — a tiny exercise to check you understood.

Want the longer story behind a topic? The [complete guide](/docs/sre-skills/cloud-infrastructure/cloud-infrastructure-guide)
covers the full 3-tier HA reference architecture.

<a class="topic-crosslink" href="/docs/sre-skills/cloud-infrastructure/cloud-infrastructure-guide">📖 Full guide: Cloud Infrastructure →</a>

<LevelBadge level="intermediate" />

:::tip How to use this page
Read **Part 1** first to learn the vocabulary. Move to **Part 2** when you
choose between designs, and check **Common mistakes** before you commit to
one. Use **Part 3** when you plan for failure and cost.

:::

## Contents {#contents}

**[Part 1 — Beginner](#part-1)**:
[What cloud infrastructure design is](#what-is-cloud-infra) ·
[AZs vs regions](#az-region)

**[Part 2 — Core](#part-2)**:
[Active-active vs active-passive](#active-modes) ·
[Compute choice](#compute) ·
[Load balancing & autoscaling](#lb-autoscaling) ·
[Common mistakes](#gotchas)

**[Part 3 — Advanced](#part-3)**:
[Disaster recovery](#dr) ·
[Cost optimization](#cost)

## Part 1 — Beginner {#part-1}

<div class="cheat-sheet cheat-sheet--sre cheat-sheet--stack">

<div class="cheat-card">

#### 1. What cloud infrastructure design is {#what-is-cloud-infra}

**In short:** it is choosing where your workloads run, how traffic reaches
them, and how they survive failures, at a cost you accept.

The cards below cover the main choices: location (AZ or region), how copies
run (active-active or active-passive), compute type, load balancing and
scaling, disaster recovery, and cost.

**Try it:** write one sentence on what could fail in a single-server setup.

</div>

<div class="cheat-card">

#### 2. AZs vs regions {#az-region}

**In short:** an AZ is a failure boundary inside a region, and a region is a
separate geographic area.

- **AZ:** isolated power, cooling, and network within a region.
- **Region:** geographically separate, with its own control plane and compliance boundary.

Default to **multi-AZ** within a region. Only go multi-region for a real
RTO/RPO or data-residency requirement. It roughly doubles complexity and cost.

**Try it:** decide whether an internal tool with no residency rules needs
multi-region. (Answer: no, multi-AZ is the default.)

</div>

</div>

## Part 2 — Core {#part-2}

<div class="cheat-sheet cheat-sheet--sre cheat-sheet--stack">

<div class="cheat-card">

#### 3. Active-active vs active-passive {#active-modes}

**In short:** active-active recovers fastest but is harder to build, and
active-passive is simpler but recovers more slowly.

| | Active-active | Active-passive |
|---|---|---|
| RTO | near-zero | nonzero (DNS/promote/warm cache) |
| Complexity | high (conflict resolution) | lower |
| Consistency | harder | easier |

**Try it:** pick a mode for a service that can accept a few minutes of downtime.

</div>

<div class="cheat-card">

#### 4. Compute choice {#compute}

**In short:** pick VMs, containers, or serverless by cold start, ops effort,
and workload shape.

| | VMs | Containers | Serverless |
|---|---|---|---|
| Cold start | slow | fast | varies |
| Ops overhead | high | medium | lowest |
| Best for | legacy/stateful | most services | spiky/event-driven |

**Try it:** choose a type for a spiky, event-driven job. (Answer: serverless.)

</div>

<div class="cheat-card">

#### 5. Load balancing & autoscaling {#lb-autoscaling}

**In short:** a load balancer spreads traffic, and autoscaling adds or removes
instances to match demand.

- L4 LB: fast, IP/port only. L7 LB: content-aware routing, TLS termination.
- Autoscaling triggers on a leading indicator (queue depth, request rate),
  not just CPU. CPU often lags the thing you actually care about.

**Try it:** name a better scaling signal than CPU for a queue worker.
(Answer: queue depth.)

</div>

<div class="cheat-card">

#### 6. Common mistakes {#gotchas}

**In short:** these are the over-engineering and wrong-signal traps from the cards above.

| Mistake | Better choice |
|---|---|
| Going multi-region without a real RTO/RPO or data-residency need | Default to multi-AZ in one region. |
| Scaling only on CPU | Scale on a leading indicator such as queue depth or request rate. |
| Choosing the fanciest DR pattern | Pick the pattern from your actual RTO/RPO. |
| Scaling up on-peak but not down off-peak | Autoscale down aggressively off-peak. |

</div>

</div>

## Part 3 — Advanced {#part-3}

<div class="cheat-sheet cheat-sheet--sre cheat-sheet--stack">

<div class="cheat-card">

#### 7. Disaster recovery {#dr}

**In short:** RTO and RPO set how much downtime and data loss you can accept,
and they decide your DR pattern.

```text
RTO = how long until you're back up
RPO = how much data you can afford to lose
```

Pick a DR pattern (backup/restore, pilot light, warm standby, active-active)
based on your actual RTO/RPO, not the fanciest option.

**Try it:** state the RTO and RPO of a service you run, then pick a pattern.

</div>

<div class="cheat-card">

#### 8. Cost optimization {#cost}

**In short:** pay for steady load with commitments, interruptible work with
spot capacity, and shrink when idle.

- Right-size instances. Most workloads are over-provisioned.
- Reserved/committed-use for steady baseline load, spot/preemptible for interruptible batch work.
- Autoscale down aggressively off-peak, not just up on-peak.

For a worked example, see the 3-tier HA reference architecture in the [complete guide](/docs/sre-skills/cloud-infrastructure/cloud-infrastructure-guide).

**Try it:** find one instance whose CPU stays low and propose a smaller size.

</div>

</div>
