---
title: "Performance Testing as a Service"
description: "How to deliver performance testing — test types, workload models, SLOs and percentiles, a working k6 load test with thresholds, bottleneck analysis, and the performance report."
sidebar_position: 8
level: intermediate
tags: [qa, performance-testing, load-testing, k6, jmeter, slo]
---

# Performance Testing as a Service

Performance testing answers three client questions: **How fast is it? How
much load can it take? What breaks first?** The work is less about the tool
and more about modelling real traffic, measuring the right numbers, and
explaining the bottleneck.

:::tip How to use this page

Run the k6 script in section 4 — it targets
[QuickPizza](https://quickpizza.grafana.com), a demo app Grafana publishes
for load-testing practice. The output shown is from a real run. Keep the load
small (a few virtual users) on any public site. Only run big tests against
systems you own or have written permission to load.

:::

<LevelBadge level="intermediate" />

<KeyTakeaways title="After this page you can">

- Choose between load, stress, spike, soak and scalability tests
- Build a workload model from production data
- Write a k6 test with realistic think time and pass/fail thresholds
- Read percentiles and find the bottleneck with the RED and USE methods
- Write a performance report a manager can act on

</KeyTakeaways>

---

## Contents {#contents}

- [1. Types of performance test](#types)
- [2. Metrics and SLOs](#metrics)
- [3. The workload model](#workload)
- [4. A working k6 load test](#k6)
- [5. Environment and test data](#environment)
- [6. Finding the bottleneck](#bottleneck)
- [7. Performance testing in CI](#ci)
- [8. The performance report](#report)
- [9. Tools](#tools)
- [Words you'll meet](#glossary)

---

## 1. Types of performance test {#types}

**In short:** each type applies a different load shape to answer a
different question.

| Type | Load shape | Question it answers |
|---|---|---|
| **Load** | Ramp to expected peak, hold | Do we meet SLOs at normal peak traffic? |
| **Stress** | Keep increasing past peak | Where does it break, and how does it fail? |
| **Spike** | Sudden jump (sale, TV ad) | Does it survive and recover from a burst? |
| **Soak / endurance** | Normal load for hours | Memory leaks, connection leaks, disk filling up? |
| **Scalability** | Load up while adding servers | Does adding capacity add throughput? |
| **Capacity** | Find max load within SLO | How many users can we serve today? |


---

## 2. Metrics and SLOs {#metrics}

**In short:** report response time as percentiles, together with throughput
and error rate — an average hides the slow requests users complain about.

| Metric | Meaning |
|---|---|
| **Response time p50 / p95 / p99** | 50% / 95% / 99% of requests were faster than this |
| **Throughput** | Requests (or transactions) per second |
| **Error rate** | Failed requests ÷ all requests |
| **Concurrent users / VUs** | Virtual users active at once |
| **Resource use** | CPU, memory, disk, network, DB connections on the servers |

Why percentiles: if 99 requests take 100 ms and one takes 10 s, the average
is about 200 ms — looks fine — but p99 shows the 10 s user.

An **SLO** (Service Level Objective) turns this into a pass/fail target, for
example: *"At 500 requests/second, p95 < 400 ms, p99 < 1 s, errors < 0.1%."*
Agree SLOs with the client **before** testing; without them, results are just numbers.

---

## 3. The workload model {#workload}

**In short:** a workload model says how many users do which actions how
often — built from production analytics, not guesses.

| User journey | Share of traffic | Steps |
|---|---|---|
| Browse products | 60% | home → category → product |
| Search | 25% | home → search → product |
| Buy | 10% | product → cart → checkout → pay |
| Account | 5% | login → orders |

Key inputs to collect:

- Peak requests per second (or sessions per hour) and when the peak happens.
- Journey mix, as above.
- **Think time** — the pause real users take between actions.
- Growth forecast: test at today's peak and at expected peak ×1.5 or ×2, as agreed.

**Little's Law** links them: *concurrent users = arrival rate × time in system*.
If 20 new sessions start per second and a session lasts 90 s, about 1,800
users are active at once.

**Try it:** for a food delivery app, write a four-row journey mix for a
Friday dinner peak. Which journey would you expect to fail first, and why?

---

## 4. A working k6 load test {#k6}

**In short:** a k6 test is JavaScript: `options` sets the load shape and
pass/fail thresholds; the default function is one user's journey.

```js title="perf/load-test.js"
// perf/load-test.js — a small load test against Grafana's public QuickPizza demo
import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'https://quickpizza.grafana.com';

export const options = {
  stages: [
    { duration: '10s', target: 5 },   // ramp up to 5 virtual users
    { duration: '20s', target: 5 },   // hold
    { duration: '5s', target: 0 },    // ramp down
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'],                   // under 1% errors
    http_req_duration: ['p(95)<800', 'p(99)<1500'],   // 95% of requests under 800 ms
    checks: ['rate>0.99'],
  },
};

export default function () {
  const home = http.get(`${BASE_URL}/`);
  check(home, { 'home is 200': (r) => r.status === 200 });

  const pizza = http.post(
    `${BASE_URL}/api/pizza`,
    JSON.stringify({ maxCaloriesPerSlice: 1000, mustBeVegetarian: false }),
    { headers: { 'Content-Type': 'application/json', Authorization: 'token abcdef0123456789' } },
  );
  check(pizza, {
    'pizza is 200': (r) => r.status === 200,
    'pizza has a name': (r) => r.json('pizza.name') !== undefined,
  });

  sleep(1);                             // think time: real users pause between actions
}
```

```bash
k6 run perf/load-test.js
```

Real result (5 virtual users, 35 seconds; numbers will differ on your run):

```text
    checks_succeeded...: 100.00% 264 out of 264
    ✓ home is 200
    ✓ pizza is 200
    ✓ pizza has a name

    http_req_duration..............: avg=298.05ms min=251.4ms med=275.3ms max=380.95ms p(90)=363.95ms p(95)=372.58ms
    http_req_failed................: 0.00%  0 out of 176
    http_reqs......................: 176    4.8846/s
    iterations.....................: 88     2.4423/s
```

If any **threshold** fails, k6 exits with a non-zero code — which fails a CI
job automatically. That is how SLOs become gates.

For the same test in JMeter (GUI-built, XML test plans, common in enterprises)
see the [JMeter guide](/docs/sdet-skills/jmeter/jmeter-guide).

**Try it:** change the stages to a spike — 0 → 10 users in 2 s, hold 10 s,
back to 0 — and compare the p95 with the steady run. Keep the numbers small.

---

## 5. Environment and test data {#environment}

**In short:** results only mean something if the test environment is like
production and the data is realistic in volume.

- **Environment:** same instance sizes, same config, same number of nodes —
  or a known ratio you scale results by (state this in the report).
- **Data volume:** a search over 100 products behaves nothing like a search
  over 2 million. Load production-like volumes (masked).
- **Load generators:** run them close to the system, not on a laptop over Wi-Fi.
  Watch *their* CPU — an overloaded generator reports fake slowness.
- **Third parties:** payment and email providers usually forbid load tests
  on their sandboxes — mock them.
- **Isolation:** nobody else testing on the environment during the run.

---

## 6. Finding the bottleneck {#bottleneck}

**In short:** when response times rise, look at the service (RED) and then at
the resources underneath it (USE) until you find the part that saturates first.

| Method | For | Check |
|---|---|---|
| **RED** (Tom Wilkie) | Each service/endpoint | **R**ate, **E**rrors, **D**uration |
| **USE** (Brendan Gregg) | Each resource (CPU, memory, disk, network, DB pool) | **U**tilisation, **S**aturation, **E**rrors |

Common bottlenecks and signs:

| Bottleneck | Sign |
|---|---|
| Database query | One endpoint slow; DB CPU high; slow-query log |
| Connection pool | Waits rise at a fixed concurrency; pool at max |
| CPU | Throughput flat while CPU at ~100% |
| Memory / garbage collection | Periodic latency spikes; memory climbs in soak tests |
| External dependency | Latency tracks a third-party call |
| Missing cache | Same data fetched repeatedly |

Use the observability stack (Grafana, Prometheus, APM (Application Performance
Monitoring) tools, traces) during the test. See
[Observability with Grafana and Prometheus](/docs/sre-skills/observability-grafana-prometheus/observability-grafana-prometheus-guide)
and [System performance](/docs/sre-skills/system-performance/system-performance-guide).

---

## 7. Performance testing in CI {#ci}

**In short:** run a small, fixed-load test on every deploy to catch
regressions; run full load/stress tests on a schedule or before big releases.

| Test | When | Size |
|---|---|---|
| Performance smoke | Every deploy to staging | A few VUs, 1–2 minutes, thresholds as gate |
| Load test | Weekly / before release | Expected peak |
| Stress / soak | Before major events, quarterly | Past peak / hours |

Compare each run with a **baseline** — "p95 went from 280 ms to 410 ms after
this release" is more useful than "p95 is 410 ms".

---

## 8. The performance report {#report}

**In short:** lead with the verdict against the SLOs, then the evidence, the
bottleneck and the recommended fix.

```text
1. Verdict: meets / does not meet SLOs at <load>; max capacity within SLO ≈ <n> req/s
2. Test set-up: environment, data volume, workload model, tool, duration
3. Results: table of p50/p95/p99, throughput, errors per journey; graphs over time
4. Bottleneck: what saturated first, with evidence (graphs, logs, traces)
5. Recommendations: ranked fixes with expected impact
6. Next test: what to re-test after fixes
```

---

## 9. Tools {#tools}

| Tool | Script in | Good for |
|---|---|---|
| **k6** | JavaScript | Developer-friendly, CI thresholds, Grafana integration |
| **JMeter** | GUI / XML | Many protocols, huge community, enterprise standard |
| **Gatling** | Scala / Java / Kotlin | High load from one machine, good reports |
| **Locust** | Python | Python teams, custom behaviour |
| **Lighthouse / WebPageTest** | — | Front-end page speed, not server load |

**Next:** [Security testing →](./security-testing.md)

---

## Words you'll meet {#glossary}

| Word | Meaning |
|---|---|
| **VU** | Virtual User — one simulated user running the script in a loop. |
| **Percentile (p95)** | The value 95% of measurements are below. |
| **Throughput** | Work done per second (requests or transactions). |
| **Think time** | A pause between actions, like a real user reading the page. |
| **Threshold** | A pass/fail rule on a metric in the test. |
| **Saturation** | A resource has more work than it can handle, so work queues up. |
| **Baseline** | A previous result you compare new runs against. |
