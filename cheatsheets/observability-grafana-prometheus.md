---
title: "Prometheus & Grafana Cheat Sheet"
description: "A beginner-to-advanced reference for Prometheus and Grafana — PromQL, golden signals, SLOs, alerting, dashboards, and long-term storage."
level: intermediate
tags: [observability, prometheus, grafana, sre, cheat-sheet]
hide_table_of_contents: true
image: /img/social/observability-grafana-prometheus.png
---

# Prometheus & Grafana cheatsheet

Learn metrics-based observability step by step, from your first PromQL query to
SLOs and long-term storage. Each section has three parts:

- **In short** — the idea in one sentence.
- **Example** — code with a comment on what each line does.
- **Try it** — a tiny exercise to check you understood.

Want the longer story behind a topic? The [complete guide](/docs/sre-skills/observability-grafana-prometheus/observability-grafana-prometheus-guide)
covers Alertmanager routing, Thanos/Mimir, logs, and APM tradeoffs.

<a class="topic-crosslink" href="/docs/sre-skills/observability-grafana-prometheus/observability-grafana-prometheus-guide">📖 Full guide: Prometheus & Grafana →</a>

<LevelBadge level="intermediate" />

:::tip How to use this page
Go through **Part 1** in order and run the queries against a Prometheus you can
reach. Use **Part 2** when you build dashboards and alerts, and **Part 3** when
you set targets or keep data for a long time.

:::

## Contents {#contents}

**[Part 1 — Beginner](#part-1)**:
[Instant vs. range vector](#vectors) ·
[rate() vs irate()](#rate) ·
[Aggregation](#aggregation)

**[Part 2 — Core](#part-2)**:
[Golden signals / RED / USE](#signals) ·
[Alerting](#alerting) ·
[Grafana basics](#grafana) ·
[Common pitfalls](#gotchas)

**[Part 3 — Advanced](#part-3)**:
[SLIs, SLOs, error budgets](#slo) ·
[Long-term storage & logs](#long-term)

## Part 1 — Beginner {#part-1}

<div class="cheat-sheet cheat-sheet--sre cheat-sheet--stack">

<div class="cheat-card">

#### 1. Instant vs. range vector {#vectors}

**In short:** an instant vector is the value now, and a range vector is a window
of past samples.

```promql
http_requests_total          # instant vector: one value per series, now
http_requests_total[5m]      # range vector: samples over the last 5m
```

Range vectors feed into functions like `rate()`. You can't graph one directly.

**Try it:** run both queries and compare what the console shows.

</div>

<div class="cheat-card">

#### 2. rate() vs irate() {#rate}

**In short:** use `rate()` for dashboards and alerts, and `irate()` only for
ad-hoc looks.

```promql
rate(http_requests_total[5m])    # per-second avg — use for alerts/dashboards
irate(http_requests_total[5m])   # last-two-points only — noisy, ad-hoc only
```

Rule of thumb: window ≥ 4x the scrape interval, or you get `NaN`/wild swings.

**Try it:** run both on one counter and see which line is smoother.

</div>

<div class="cheat-card">

#### 3. Aggregation {#aggregation}

**In short:** combine many series into the few you care about.

```promql
sum(rate(http_requests_total[5m])) by (route)                                    # request rate per route
sum(rate(http_requests_total{status=~"5.."}[5m]))                                # total rate of 5xx responses
histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m]))         # p95 latency from histogram buckets
```

**Try it:** change `by (route)` to another label your metrics have.

</div>

</div>

## Part 2 — Core {#part-2}

<div class="cheat-sheet cheat-sheet--sre cheat-sheet--stack">

<div class="cheat-card">

#### 4. Golden signals / RED / USE {#signals}

**In short:** three standard checklists tell you what to measure.

| Framework | Signals |
|---|---|
| Golden Signals | latency, traffic, errors, saturation |
| RED (services) | rate, errors, duration |
| USE (resources) | utilization, saturation, errors |

**Try it:** pick one service and list its RED signals as metric names.

</div>

<div class="cheat-card">

#### 5. Alerting {#alerting}

**In short:** a Prometheus alert rule fires when a query stays true for a set
time.

```yaml
- alert: HighErrorRate            # name of the alert
  expr: sum(rate(http_requests_total{status=~"5.."}[5m])) / sum(rate(http_requests_total[5m])) > 0.05   # 5xx share above 5%
  for: 10m                        # must stay true for 10 minutes
  labels: { severity: page }      # label used for routing
```

Alertmanager handles routing, grouping, dedup, and silences on top of
Prometheus's raw alert rules.

**Try it:** change the threshold to 1% and say how the alert behaves.

</div>

<div class="cheat-card">

#### 6. Grafana basics {#grafana}

**In short:** Grafana turns queries into dashboards.

- Dashboards = panels, each backed by a PromQL (or other datasource) query.
- Variables (`$env`, `$instance`) make one dashboard reusable across scopes.
- Alerting can live in Grafana itself or be delegated to Alertmanager.

**Try it:** add an `$env` variable to a dashboard and use it in one panel.

</div>

<div class="cheat-card">

#### 7. Common pitfalls {#gotchas}

**In short:** most mistakes come from the rules of thumb above.

| Pitfall | Fix |
|---|---|
| Graphing a range vector directly | Wrap it in `rate()` |
| Using `irate()` in alerts or dashboards | Use `rate()` |
| `rate()` window under 4x the scrape interval | Widen the window to avoid `NaN` and swings |
| Reading only the mean latency | Use p50/p95/p99 |

**Try it:** check one of your alert rules against the table.

</div>

</div>

## Part 3 — Advanced {#part-3}

<div class="cheat-sheet cheat-sheet--sre cheat-sheet--stack">

<div class="cheat-card">

#### 8. SLIs, SLOs, error budgets {#slo}

**In short:** an SLI is what you measure, an SLO is the target, and the error
budget is the room left.

```text
SLI: the measured indicator (e.g. % requests under 300ms)
SLO: the target (e.g. 99.9% over 30 days)
Error budget: 100% - SLO — how much unreliability you can spend
```

Burn-rate alerts (fast + slow window) catch budget-draining incidents without
paging on every blip.

**Try it:** for a 99.9% SLO over 30 days, say what the error budget is.
(Answer: 0.1%.)

</div>

<div class="cheat-card">

#### 9. Long-term storage & logs {#long-term}

**In short:** Prometheus keeps data on local disk, so add a backend to keep it
longer, and use logs for the "what".

Thanos/Mimir/Cortex extend Prometheus retention beyond local disk with
object-storage backends. Logs (ELK/EFK) and metrics are complementary. Metrics
tell you *something* is wrong, logs tell you *what*.

**Try it:** say which one you open first when an alert fires, and which second.

</div>

</div>
