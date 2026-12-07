---
title: "Advanced Java for SRE"
description: "SRE-focused advanced Java topics: OpenTelemetry tracing, resilience patterns, advanced GC and ZGC, JVM startup and native images, and capacity planning."
sidebar_position: 4
level: advanced
tags: [java, sre]
image: /img/social/java-guide.png
---

# Advanced Java for SRE

The bigger topics an SRE (Site Reliability Engineer) meets when running Java at
scale. Part of the [Role Guides](/docs/role-guides/role-guides-overview).

:::tip How to use this page
Read [Java for SRE](/docs/role-guides/sre/java-for-sre) first. Each section has
**In short** (the idea), an **Example**, and **Try it** (a small exercise). The
sections are independent.

:::

---

## 1. Distributed tracing with OpenTelemetry {#tracing}

**In short:** a **trace** follows one request across many services. Each step is
a **span**. Tracing shows which service made a request slow.

The easiest start needs no code changes. Attach the **OpenTelemetry Java
agent** when you start the JVM:

```bash
java -javaagent:/opt/otel/opentelemetry-javaagent.jar \
     -Dotel.service.name=shop \
     -Dotel.exporter.otlp.endpoint=http://otel-collector:4317 \
     -jar app.jar
```

The agent automatically traces HTTP servers and clients, JDBC, Kafka and many
more libraries. Add your own span for a business step:

```java
Tracer tracer = GlobalOpenTelemetry.getTracer("shop");

void checkout(String orderId) {
    Span span = tracer.spanBuilder("checkout").startSpan();
    try (Scope scope = span.makeCurrent()) {
        span.setAttribute("order.id", orderId);
        // work here
    } catch (Exception e) {
        span.recordException(e);
        span.setStatus(StatusCode.ERROR);
        throw e;
    } finally {
        span.end();
    }
}
```

The trace ID travels between services in the `traceparent` HTTP header. Put the
same ID in your logs (the agent can do this for you), so you can jump from a
slow trace to its log lines.

See the [OpenTelemetry guide](/docs/sre-skills/opentelemetry/opentelemetry-guide).

**Try it:** run two small services where A calls B. Open the trace and find
which span is slowest.

---

## 2. Resilience patterns {#resilience}

**In short:** one slow dependency should not take down everything. These
patterns limit the damage.

| Pattern | What it does |
|---|---|
| **Timeout** | Stops waiting after a set time. Every outbound call needs one. |
| **Retry with backoff** | Tries again after a growing delay; only for safe calls |
| **Circuit breaker** | After many failures, stops calling for a while and fails fast |
| **Bulkhead** | Gives each dependency its own limited pool, so one cannot use all threads |
| **Rate limiter** | Caps how many calls are made per second |
| **Fallback** | Returns a safe default when the call fails |

**Resilience4j** implements these for Java:

```java
CircuitBreaker breaker = CircuitBreaker.of("payments", CircuitBreakerConfig.custom()
        .failureRateThreshold(50)                          // open when half of calls fail
        .slidingWindowSize(20)
        .waitDurationInOpenState(Duration.ofSeconds(30))   // then try a few calls again
        .build());

Bulkhead bulkhead = Bulkhead.of("payments", BulkheadConfig.custom()
        .maxConcurrentCalls(20).build());

Supplier<PaymentResult> call = () -> gateway.charge(orderId, cents);
Supplier<PaymentResult> safe = Decorators.ofSupplier(call)
        .withBulkhead(bulkhead)
        .withCircuitBreaker(breaker)
        .withFallback(List.of(CallNotPermittedException.class),
                      e -> PaymentResult.pending())
        .decorate();
```

Circuit breaker states: **closed** (normal) → **open** (failing fast) →
**half-open** (testing) → closed again. Export the state as a metric and alert
when a breaker stays open.

:::warning Retries can multiply load
If each of 3 layers retries 3 times, one failure becomes 27 calls. Retry at one
layer only, and use a retry budget.

:::

**Try it:** make a fake dependency fail 100% of the time. Watch the breaker open,
then close once the dependency recovers.

---

## 3. Advanced garbage collection {#gc}

**In short:** choose a collector for your goal, then measure.

| Collector | Goal | Use when |
|---|---|---|
| **G1** (default) | Balance of speed and pause time | Most services |
| **ZGC** | Pauses under a few ms, any heap size | Latency-sensitive, large heaps |
| **Parallel** | Highest total throughput | Batch jobs where pauses do not matter |
| **Serial** | Minimal overhead | Tiny containers (under 1 CPU or 1 GB) |

```bash
java -XX:+UseZGC -XX:+ZGenerational -XX:MaxRAMPercentage=70 -jar app.jar
```

Steps for tuning, in order:

1. Turn on GC logs and gather a baseline under realistic load.
2. Reduce allocation first. It is the cheapest fix (avoid creating huge numbers of
   short-lived objects in hot paths).
3. Fix the heap size. Heap too small causes frequent GC; too big can lengthen
   pauses with some collectors.
4. Only then change collector settings, one at a time, and compare.

Useful signs: **allocation rate** (MB/s), **promotion rate** (data moving to
the old generation), and **live set** (heap size after a full collection).
Capacity should be about 2–3 times the live set.

**Try it:** run the same load test with G1 and ZGC. Compare p99 latency and CPU use.

---

## 4. Startup time, native images and CRaC {#startup}

**In short:** the JVM starts slowly and "warms up" (compiling hot code) over the
first minutes. This matters for autoscaling and serverless.

| Option | Effect | Trade-off |
|---|---|---|
| **Class Data Sharing (AppCDS)** | Faster class loading, lower memory | Extra build step |
| **Spring AOT** | Less work at start-up | Build changes |
| **GraalVM native image** | Starts in milliseconds, small memory | Long builds, no runtime class loading, lower peak speed |
| **CRaC** (checkpoint/restore) | Restores a warm, already-running JVM | Needs a supporting JDK and Linux |
| **Readiness delay** | Hide warm-up behind a readiness probe | Slower rollouts |

```bash
# AppCDS: record once, reuse on every start (Java 19+)
java -XX:ArchiveClassesAtExit=app.jsa -jar app.jar   # run, exercise, stop
java -XX:SharedArchiveFile=app.jsa -jar app.jar
```

A **warm-up** problem looks like errors or slow responses right after a deploy.
Fixes: a readiness probe that waits long enough, send a few synthetic requests
before taking traffic, or ramp traffic up slowly.

**Try it:** measure the time from process start to the first successful
`/actuator/health` with and without AppCDS.

---

## 5. Capacity planning {#capacity}

**In short:** work out how much a service can take before it breaks, so you add
capacity before users notice.

Steps:

1. **Load test** a single instance with a realistic mix of requests, raising the
   rate until latency or errors climb. Note the rate at the "knee".
2. **Find the bottleneck** at that point: CPU, heap or GC, thread pool,
   database pool, or a downstream limit.
3. **Set a safe limit.** Plan to run at 50–70% of the knee, so one lost instance
   or a traffic spike does not push the rest over.
4. **Autoscale** on a metric that reflects load (requests per instance or CPU),
   not memory (the JVM keeps memory it has claimed).

**Little's Law** helps size pools: `concurrent requests = arrival rate × average
time`. At 200 requests per second with 100 ms average latency, about 20 requests
are in flight at once. A pool of 10 threads cannot keep up.

```yaml
# Kubernetes HorizontalPodAutoscaler
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata: { name: shop }
spec:
  scaleTargetRef: { apiVersion: apps/v1, kind: Deployment, name: shop }
  minReplicas: 3
  maxReplicas: 20
  metrics:
    - type: Resource
      resource: { name: cpu, target: { type: Utilization, averageUtilization: 60 } }
```

Keep at least 3 replicas across zones, so losing one still leaves headroom.

**Try it:** use a load tool (such as k6 or JMeter) to find the request rate where
p95 latency doubles. See the [JMeter guide](/docs/sdet-skills/jmeter/jmeter-guide).

---

## 6. Where to go next

- Linux-level tools for the same incidents: [Linux debugging reference](/docs/sre-skills/incident-response-mastery/linux-debugging-reference)
- Incident practice: [Incident simulation labs](/docs/sre-skills/incident-response-mastery/incident-simulation-labs)
- Language depth: [Java: The Complete Guide](/docs/sdet-skills/java/java-guide)
