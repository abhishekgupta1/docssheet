---
title: "OpenTelemetry Cheat Sheet"
description: "A beginner-to-advanced reference for OpenTelemetry — traces and spans, the three signals, context propagation, API/SDK/Collector, instrumentation, and sampling."
level: intermediate
tags: [opentelemetry, observability, sre, cheat-sheet]
hide_table_of_contents: true
image: /img/social/opentelemetry.png
---

# OpenTelemetry cheatsheet

Learn OpenTelemetry step by step, from spans and traces to the Collector and
sampling. Each section has three parts:

- **In short** — the idea in one sentence.
- **Example** — a diagram or table that shows it.
- **Try it** — a tiny exercise to check you understood.

Want the longer story behind a topic? The [complete guide](/docs/sre-skills/opentelemetry/opentelemetry-guide)
covers instrumentation deep-dives and Collector pipeline config.

<a class="topic-crosslink" href="/docs/sre-skills/opentelemetry/opentelemetry-guide">📖 Full guide: OpenTelemetry →</a>

<LevelBadge level="intermediate" />

:::tip How to use this page
Go through **Part 1** in order to learn spans, traces, and the three signals.
Use **Part 2** when you instrument a service, and **Part 3** when you decide
how much telemetry to keep. Sketch a trace for one of your own requests as you
read.

:::

## Contents {#contents}

**[Part 1 — Beginner](#part-1)**:
[Spans & traces](#spans-traces) ·
[Three signals](#signals) ·
[Architecture: API, SDK, Collector](#architecture)

**[Part 2 — Core](#part-2)**:
[Context propagation](#context-propagation) ·
[Instrumentation: auto vs manual](#instrumentation) ·
[Common pitfalls](#gotchas)

**[Part 3 — Advanced](#part-3)**:
[Sampling](#sampling)

## Part 1 — Beginner {#part-1}

<div class="cheat-sheet cheat-sheet--sre cheat-sheet--stack">

<div class="cheat-card">

#### 1. Spans & traces {#spans-traces}

**In short:** a span is one timed unit of work, and a trace is a tree of spans
sharing one trace ID.

```text
Trace (trace_id=abc123)
└─ span: HTTP GET /checkout        120ms
    ├─ span: validate-cart          15ms
    ├─ span: charge-card            80ms
    └─ span: send-confirmation      10ms
```

A span has a name, start/end time, attributes, events, and status (OK/Error).

**Try it:** sketch a trace like this for one request in your own system.

</div>

<div class="cheat-card">

#### 2. Three signals {#signals}

**In short:** traces, metrics, and logs each answer a different question.

| Signal | Answers |
|---|---|
| Traces | where did the request go, and where was it slow |
| Metrics | how much / how often, aggregated over time |
| Logs | what exactly happened at a point in time |

**Try it:** for "checkout is slow", say which signal you would open first.

</div>

<div class="cheat-card">

#### 3. Architecture: API, SDK, Collector {#architecture}

**In short:** your code calls the API, the SDK does the work, and the Collector
ships data onward.

- **API** — vendor-neutral instrumentation surface your code calls.
- **SDK** — the implementation (sampling, batching, exporting).
- **Collector** — a separate process that receives, processes, and exports
  telemetry. It decouples your app from any specific backend.

**Try it:** say which of the three you would change to switch backends.
(Answer: the Collector.)

</div>

</div>

## Part 2 — Core {#part-2}

<div class="cheat-sheet cheat-sheet--sre cheat-sheet--stack">

<div class="cheat-card">

#### 4. Context propagation {#context-propagation}

**In short:** the trace context travels in request headers, which links spans
from different services into one trace.

The active `SpanContext` (`trace_id`, `span_id`, `trace_flags`) is injected into
outgoing request headers and extracted downstream. The next service's span then
becomes a child of the caller's. This is what stitches a distributed trace
together across services.

**Try it:** name the three fields in a `SpanContext`.

</div>

<div class="cheat-card">

#### 5. Instrumentation: auto vs manual {#instrumentation}

**In short:** start with auto-instrumentation, then add manual spans where you
need business context.

Auto-instrumentation (agent/library hooks) gets you 80% for free with zero code
changes. Manual spans and attributes fill the gap for business-specific context
that auto-instrumentation can't know about.

**Try it:** name one business value, such as an order type, you would add as a
manual attribute.

</div>

<div class="cheat-card">

#### 6. Common pitfalls {#gotchas}

**In short:** broken traces, noisy traces, and missing errors are the usual
problems.

| Pitfall | Result |
|---|---|
| No context propagation across an async boundary (queue, background job) | Broken traces |
| Over-instrumenting | Noisy, expensive traces nobody reads |
| Sampling too aggressively | Missing the rare error that mattered |

**Try it:** find one queue or background job in your system and check whether
context crosses it.

</div>

</div>

## Part 3 — Advanced {#part-3}

<div class="cheat-sheet cheat-sheet--sre cheat-sheet--stack">

<div class="cheat-card">

#### 7. Sampling {#sampling}

**In short:** sampling decides which traces you keep, either at the start or
after the whole trace is seen.

- **Head-based** decides at trace start. It is cheap, but may miss rare errors.
- **Tail-based** decides after seeing the full trace. It catches errors and slow
  traces reliably, but needs the Collector to buffer.

**Try it:** say which kind you would pick if you must never lose an error trace.
(Answer: tail-based.)

</div>

</div>
