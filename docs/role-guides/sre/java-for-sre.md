---
title: "Java for SRE"
description: "How Java fundamentals map to keeping systems reliable: JVM health, heap and thread dumps, GC logs, metrics, structured logs, health checks, SLOs, and safe automation."
sidebar_position: 3
level: intermediate
tags: [java, sre]
image: /img/social/java-guide.png
---

# Java for SRE

## How the Fundamentals Help You Keep Systems Reliable

**SRE** means **Site Reliability Engineer**. An SRE keeps systems running,
finds out why they break, and automates the repeated work.

Most SREs do not write large Java applications. They **run** them. A large
share of production services (Spring Boot, Kafka, Elasticsearch, Cassandra) run
on the JVM, so you need to know how the JVM behaves and how to look inside it.
You also sometimes write small Java tools and checks.

Learn the basics first with the [Java cheat sheet](/cheatsheets/java) and
[Milestones 1–7](/docs/learning-path/java/implementation-roadmap). Part of the
[Role Guides](/docs/role-guides/role-guides-overview).

Each use case has the same parts:

- **The task** – what you need to do.
- **Fundamentals used** – which basic ideas solve it.
- **How it works** – the steps in plain words.
- **Code or commands** – an example you can copy and change.
- **Try it** – a small exercise.

:::tip How to use this page
Have a Java service you can run on your computer (a Spring Boot demo is fine).
Most use cases here are commands you run against it. Read
[Advanced Java for SRE](/docs/role-guides/sre/advanced-java-for-sre) afterwards.

:::

---

## Contents

1. [Fundamentals Map for SRE](#1-fundamentals-map-for-sre)
2. [Use Case: Understand How the JVM Uses Memory](#2-use-case-understand-how-the-jvm-uses-memory)
3. [Use Case: Size the JVM in a Container](#3-use-case-size-the-jvm-in-a-container)
4. [Use Case: Read a Thread Dump](#4-use-case-read-a-thread-dump)
5. [Use Case: Investigate a Memory Leak with a Heap Dump](#5-use-case-investigate-a-memory-leak-with-a-heap-dump)
6. [Use Case: Read Garbage Collection Logs](#6-use-case-read-garbage-collection-logs)
7. [Use Case: Find High CPU](#7-use-case-find-high-cpu)
8. [Use Case: Record a Profile with Flight Recorder](#8-use-case-record-a-profile-with-flight-recorder)
9. [Use Case: Publish Metrics for Prometheus](#9-use-case-publish-metrics-for-prometheus)
10. [Use Case: Write Structured Logs](#10-use-case-write-structured-logs)
11. [Use Case: Add Health Checks](#11-use-case-add-health-checks)
12. [Use Case: Write a Small Health-Check Tool](#12-use-case-write-a-small-health-check-tool)
13. [Use Case: Calculate SLOs and Error Budgets](#13-use-case-calculate-slos-and-error-budgets)
14. [Use Case: Shut Down Cleanly](#14-use-case-shut-down-cleanly)
15. [Common Java Incidents and First Moves](#15-common-java-incidents-and-first-moves)
16. [Practice Projects](#16-practice-projects)
17. [Skills Checklist](#17-skills-checklist)

---

## 1. Fundamentals Map for SRE

| Fundamental | Where an SRE uses it |
|---|---|
| Heap, stack, objects | Understanding `OutOfMemoryError` and memory growth |
| Garbage collection | Pauses, latency spikes, CPU use |
| Threads and pools | Stuck requests, deadlocks, pool exhaustion |
| Exceptions and stack traces | Reading logs to find the root cause |
| Classes and the classpath | "ClassNotFound" and version-conflict errors |
| `Duration`, timeouts | Setting safe limits on calls |
| Streams and files | Quick log or data tools |
| `HttpClient` | A tiny health checker |
| Build tools and JARs | Knowing exactly what is deployed |
| Lambdas, executors | Checking many servers at once |

---

## 2. Use Case: Understand How the JVM Uses Memory

**The task:** know what "the Java process uses 4 GB" actually means.

**Fundamentals used:** heap, garbage collection, references.

**How it works:** the JVM's memory has several parts. Only the first is the
"Java heap".

| Area | What lives there | Controlled by |
|---|---|---|
| **Heap** | All objects | `-Xmx`, `-XX:MaxRAMPercentage` |
| **Metaspace** | Class definitions | `-XX:MaxMetaspaceSize` |
| **Thread stacks** | Local variables of each thread | `-Xss` × thread count |
| **Code cache** | Compiled machine code | `-XX:ReservedCodeCacheSize` |
| **Direct buffers** | Memory outside the heap (network, files) | `-XX:MaxDirectMemorySize` |

So the process uses **more than `-Xmx`**. A rule of thumb: leave 25–30% of the
container limit for everything that is not heap.

The heap is split by age. New objects start in the **young generation**. The few
that survive move to the **old generation**. Most objects die young, which is
why young collections are quick.

```bash
jcmd <pid> VM.native_memory summary     # needs -XX:NativeMemoryTracking=summary at start
jcmd <pid> GC.heap_info
```

**Try it:** start a Java process with `-Xmx256m` and compare `-Xmx` with the
process's resident memory (`ps -o rss= -p <pid>`).

---

## 3. Use Case: Size the JVM in a Container

**The task:** stop containers being killed for using too much memory.

**Fundamentals used:** heap sizing, container limits.

**How it works:** since Java 10 the JVM reads the container limit. Tell it what
share to use for the heap.

```dockerfile
ENTRYPOINT ["java", \
  "-XX:MaxRAMPercentage=70", \
  "-XX:+ExitOnOutOfMemoryError", \
  "-XX:+HeapDumpOnOutOfMemoryError", \
  "-XX:HeapDumpPath=/dumps", \
  "-jar", "app.jar"]
```

```yaml
resources:
  requests: { cpu: "500m", memory: "1Gi" }
  limits:   { memory: "1Gi" }       # heap is about 700Mi, the rest is non-heap
```

Two symptoms and what they mean:

| Symptom | Likely cause |
|---|---|
| Pod `OOMKilled` (exit 137), no Java error | Total process memory passed the container limit. Lower `MaxRAMPercentage`. |
| `java.lang.OutOfMemoryError: Java heap space` | The heap itself is full. A leak or heap set too low. |

`-XX:+ExitOnOutOfMemoryError` makes the process exit, so the orchestrator
restarts it, instead of staying alive in a broken state.

**Try it:** run a container with a 512 MB limit and `-Xmx1g`. Watch what
happens when the heap grows.

---

## 4. Use Case: Read a Thread Dump

**The task:** find out why requests hang.

**Fundamentals used:** threads, locks, stack traces.

**How it works:** a thread dump lists every thread and what it is doing right
now. Take **three dumps, a few seconds apart**. Threads in the same place every
time are the stuck ones.

```bash
jcmd <pid> Thread.print > dump1.txt
sleep 5
jcmd <pid> Thread.print > dump2.txt
```

Read the thread states:

| State | Meaning |
|---|---|
| `RUNNABLE` | Running or ready to run (also appears for threads waiting in network I/O) |
| `BLOCKED` | Waiting for a `synchronized` lock another thread holds |
| `WAITING` / `TIMED_WAITING` | Waiting on a condition, queue or sleep |

What to look for:

- Many threads `BLOCKED` on the same lock: lock contention. The dump names the
  lock owner.
- A line `Found one Java-level deadlock`: two threads wait for each other.
  `jcmd` prints it for you.
- All pool threads (`http-nio-8080-exec-*`) waiting in the same database or HTTP
  call: the downstream is slow, or the connection pool is empty.

```text
"http-nio-8080-exec-7" #52 TIMED_WAITING
   at com.zaxxer.hikari.pool.HikariPool.getConnection(HikariPool.java:181)
```

That one line says: the request thread is waiting for a free database connection.

**Try it:** write a small program with two threads that take two locks in
opposite orders. Capture a dump and find the deadlock line.

---

## 5. Use Case: Investigate a Memory Leak with a Heap Dump

**The task:** heap use grows until the service falls over.

**Fundamentals used:** references, collections, garbage collection.

**How it works:** Java has no manual memory leaks. A leak means something still
**holds a reference** to objects you no longer need, often a static `Map` or
`List` that only grows.

```bash
jcmd <pid> GC.heap_dump /dumps/heap.hprof      # briefly pauses the app
# or let the JVM save one for you when memory runs out (see use case 3)
```

Open the file in **Eclipse MAT** or **VisualVM**. Follow this path:

1. Open the **Leak Suspects** report.
2. Look at the **dominator tree**: objects that keep the most memory alive.
3. Choose the largest one and follow **Path to GC Roots** to see who holds it.

The classic leak:

```java
public class Metrics {
    private static final Map<String, List<Event>> history = new HashMap<>();   // never cleared
    public static void record(String user, Event e) {
        history.computeIfAbsent(user, k -> new ArrayList<>()).add(e);
    }
}
```

Fixes: bound the size, set an expiry (use Caffeine), or stop keeping the data.

:::warning Heap dumps hold secrets
A dump contains everything in memory: passwords, tokens, personal data. Store it
securely and delete it when done.

:::

**Try it:** write the leak above, run it with `-Xmx64m`, and find the growing
`HashMap` in a dump.

---

## 6. Use Case: Read Garbage Collection Logs

**The task:** work out whether GC causes slow responses.

**Fundamentals used:** heap generations, pauses.

**How it works:** turn on GC logging (cheap and safe in production):

```bash
java -Xlog:gc*:file=/var/log/app/gc.log:time,uptime:filecount=5,filesize=20M -jar app.jar
```

A typical line:

```text
[12.345s] GC(21) Pause Young (Normal) (G1 Evacuation Pause) 612M->140M(1024M) 8.4ms
```

Read it as: a young collection took **8.4 ms** and reduced heap use from 612 MB
to 140 MB, with a 1024 MB heap.

What to check:

| Sign | Meaning | Action |
|---|---|---|
| Pauses over 200 ms, often | GC is hurting latency | Try ZGC, or fix allocation |
| `Pause Full` | Heap is nearly full; very costly | Look for a leak or raise the heap |
| Heap after GC keeps rising | Probable leak | Take a heap dump |
| GC takes over 10% of time | Heap too small or too much garbage | Raise heap, reduce allocation |

**Try it:** run any service under load with GC logging and find the longest
pause.

---

## 7. Use Case: Find High CPU

**The task:** a Java process uses 400% CPU. Which code?

**Fundamentals used:** threads, stack traces.

**How it works:** find the busiest *thread*, then find that thread in a thread
dump.

```bash
top -H -p <pid>                  # shows CPU per thread; note the busiest thread ID (decimal)
printf '%x\n' <thread-id>        # convert it to hex
jcmd <pid> Thread.print | grep -A 15 "nid=0x<hex-id>"
```

The `nid` field in the dump is the thread's native ID in hex. The lines under it
show what that thread is running.

If the busy threads are named `GC Thread` or `G1 Conc`, the problem is garbage
collection (use case 6). If they are application threads, the stack trace shows
the loop or the regex or the JSON parsing that burns CPU.

**Try it:** write a method with an endless loop in a thread named `worker`. Find
it using only `top -H` and `jcmd`.

---

## 8. Use Case: Record a Profile with Flight Recorder

**The task:** see where time and memory go, in production, with low overhead.

**Fundamentals used:** profiling, sampling.

**How it works:** **JDK Flight Recorder (JFR)** is built in and costs about 1–2%
of CPU.

```bash
jcmd <pid> JFR.start name=run duration=120s filename=/tmp/run.jfr settings=profile
jcmd <pid> JFR.check
```

Open `run.jfr` in **JDK Mission Control**. Start with these views:

- **Method Profiling:** which methods use the most CPU.
- **Memory:** allocation by class and by stack.
- **Lock Instances:** where threads wait for locks.
- **Java Application → I/O:** slow socket and file calls.

**Try it:** record two minutes of a service under load and name the top three
methods by CPU.

---

## 9. Use Case: Publish Metrics for Prometheus

**The task:** make the service's health visible on a dashboard.

**Fundamentals used:** counters, gauges, timers; libraries.

**How it works:** **Micrometer** (included with Spring Boot) collects JVM and
HTTP metrics and exposes them in Prometheus format.

```xml
<dependency>
  <groupId>io.micrometer</groupId>
  <artifactId>micrometer-registry-prometheus</artifactId>
</dependency>
```

```yaml
management:
  endpoints.web.exposure.include: health,prometheus
  metrics.tags.application: shop
```

```bash
curl localhost:8080/actuator/prometheus | head
```

Add your own business metric:

```java
@Service
class Checkout {
    private final Counter paid;
    private final Timer latency;

    Checkout(MeterRegistry registry) {
        this.paid = Counter.builder("orders.paid").description("Paid orders").register(registry);
        this.latency = Timer.builder("checkout.latency").publishPercentiles(0.5, 0.95, 0.99)
                .register(registry);
    }

    void pay() {
        latency.record(() -> { /* work */ });
        paid.increment();
    }
}
```

Key JVM metrics to chart and alert on:

| Metric | Why it matters |
|---|---|
| `jvm_memory_used_bytes` (heap) | Growth over time suggests a leak |
| `jvm_gc_pause_seconds` | Latency caused by GC |
| `jvm_threads_live_threads` | Thread leaks or pool growth |
| `hikaricp_connections_active` / `pending` | Database pool exhaustion |
| `http_server_requests_seconds` | Request rate, errors, latency |

:::warning Watch label cardinality
Do not put user IDs or full URLs in metric labels. Every unique value creates a
new time series, and Prometheus runs out of memory.

:::

See [Observability with Grafana & Prometheus](/docs/sre-skills/observability-grafana-prometheus/observability-grafana-prometheus-guide).

**Try it:** build a Grafana panel for the 95th percentile of
`http_server_requests_seconds`.

---

## 10. Use Case: Write Structured Logs

**The task:** logs a machine can search, joined across services.

**Fundamentals used:** `Map`, strings, logging libraries.

**How it works:** write each log line as JSON, and attach a **trace ID** to
every line of one request using SLF4J's `MDC`.

```java
private static final Logger log = LoggerFactory.getLogger(PaymentService.class);

void charge(String orderId, long cents) {
    MDC.put("orderId", orderId);
    try {
        log.info("charging card amountCents={}", cents);
        // ...
    } catch (Exception e) {
        log.error("charge failed", e);      // passes the exception, so the stack trace is kept
        throw e;
    } finally {
        MDC.clear();
    }
}
```

Spring Boot 3.4 and newer can write JSON logs directly:

```yaml
logging:
  structured:
    format:
      console: ecs
```

Rules:

- One event per line; stack traces included inside the JSON field.
- Use levels properly: `ERROR` means a human should look.
- Never log passwords, tokens or full card numbers.

**Try it:** make a request, then find every log line for that request using one
trace ID.

---

## 11. Use Case: Add Health Checks

**The task:** let the platform know when to send traffic and when to restart.

**Fundamentals used:** interfaces, `Duration`.

**How it works:** two different questions:

| Probe | Question | If it fails |
|---|---|---|
| **Liveness** | Is the process stuck beyond repair? | Restart the container |
| **Readiness** | Can it serve traffic now? | Stop sending traffic, but do not restart |

Keep liveness **simple**. If it checks the database and the database is down,
every pod restarts, and the outage gets worse.

```java
@Component
class PaymentGatewayHealth implements HealthIndicator {
    private final PaymentClient client;
    PaymentGatewayHealth(PaymentClient client) { this.client = client; }

    @Override
    public Health health() {
        try {
            client.ping(Duration.ofSeconds(1));
            return Health.up().build();
        } catch (Exception e) {
            return Health.down().withDetail("error", e.getClass().getSimpleName()).build();
        }
    }
}
```

```yaml
management:
  endpoint.health.probes.enabled: true
  health.readinessstate.enabled: true
```

**Try it:** make the payment client fail and watch `/actuator/health/readiness`
change while liveness stays up.

---

## 12. Use Case: Write a Small Health-Check Tool

**The task:** check many endpoints at once and exit with a result a script or
CI job can use.

**Fundamentals used:** `HttpClient`, virtual threads, streams, exit codes.

```java
import java.net.URI;
import java.net.http.*;
import java.time.Duration;
import java.util.*;
import java.util.concurrent.*;

public class Check {
    record Result(String url, int status, long millis, String error) {
        boolean ok() { return error == null && status >= 200 && status < 400; }
    }

    public static void main(String[] args) throws Exception {
        List<String> urls = List.of(args);
        HttpClient client = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(2)).build();

        try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {
            List<Future<Result>> futures = urls.stream()
                    .map(u -> pool.submit(() -> probe(client, u))).toList();

            int failures = 0;
            for (Future<Result> f : futures) {
                Result r = f.get();
                System.out.printf("%-40s %s %d ms %s%n",
                        r.url(), r.ok() ? "OK  " : "FAIL", r.millis(),
                        r.error() == null ? r.status() : r.error());
                if (!r.ok()) failures++;
            }
            System.exit(failures == 0 ? 0 : 1);       // non-zero tells the caller something failed
        }
    }

    static Result probe(HttpClient client, String url) {
        long start = System.nanoTime();
        try {
            var req = HttpRequest.newBuilder(URI.create(url)).timeout(Duration.ofSeconds(3)).build();
            var resp = client.send(req, HttpResponse.BodyHandlers.discarding());
            return new Result(url, resp.statusCode(), (System.nanoTime() - start) / 1_000_000, null);
        } catch (Exception e) {
            return new Result(url, 0, (System.nanoTime() - start) / 1_000_000, e.getClass().getSimpleName());
        }
    }
}
```

Run it: `java Check.java https://example.com https://example.org`

**Try it:** add a `--retries` option and a JSON output format.

---

## 13. Use Case: Calculate SLOs and Error Budgets

**The task:** turn "the service should be reliable" into a number.

**Fundamentals used:** `long` arithmetic, `Duration`.

**How it works:** an **SLO** (Service Level Objective) is a target such as
99.9% of requests succeed over 30 days. The **error budget** is what is left
over: the failures you can afford.

```java
public final class ErrorBudget {

    public static long allowedFailures(long totalRequests, double sloPercent) {
        return (long) Math.floor(totalRequests * (100.0 - sloPercent) / 100.0);
    }

    public static double budgetRemainingPercent(long total, long failed, double sloPercent) {
        long allowed = allowedFailures(total, sloPercent);
        if (allowed == 0) return failed == 0 ? 100.0 : 0.0;
        return Math.max(0.0, 100.0 * (allowed - failed) / allowed);
    }

    public static java.time.Duration allowedDowntime(double sloPercent, java.time.Duration window) {
        long seconds = (long) (window.getSeconds() * (100.0 - sloPercent) / 100.0);
        return java.time.Duration.ofSeconds(seconds);
    }
}
```

| SLO | Allowed downtime per 30 days |
|---|---|
| 99% | about 7 h 12 min |
| 99.9% | about 43 min |
| 99.99% | about 4 min 19 s |

When the budget is nearly used up, slow down risky releases and spend time on
reliability. In Prometheus, calculate the error rate with
`sum(rate(http_server_requests_seconds_count{status=~"5.."}[5m])) / sum(rate(http_server_requests_seconds_count[5m]))`.

**Try it:** with 10 million requests in a month and a 99.95% SLO, how many
failures are allowed? Check with the code.

---

## 14. Use Case: Shut Down Cleanly

**The task:** deploy without dropping requests in flight.

**Fundamentals used:** shutdown hooks, executors, signals.

**How it works:** on `SIGTERM` the JVM runs **shutdown hooks**. Spring Boot's
graceful shutdown stops accepting new requests and waits for running ones.

```yaml
server:
  shutdown: graceful
spring:
  lifecycle:
    timeout-per-shutdown-phase: 25s
```

In Kubernetes, set `terminationGracePeriodSeconds` longer than that wait (for
example 40 s). For a plain Java program:

```java
Runtime.getRuntime().addShutdownHook(new Thread(() -> {
    System.out.println("shutting down: finishing work");
    pool.shutdown();
    try { pool.awaitTermination(20, TimeUnit.SECONDS); } catch (InterruptedException ignored) {}
}));
```

:::warning PID 1 in containers
If a shell script starts Java, the signal may never reach the JVM. Use the
`ENTRYPOINT ["java", ...]` form, so Java is the main process.

:::

**Try it:** start a request that takes 10 seconds, send `SIGTERM`, and check the
request still finishes.

---

## 15. Common Java Incidents and First Moves

| Symptom | First checks |
|---|---|
| Latency spikes every few minutes | GC logs: pause times; heap after GC |
| `OutOfMemoryError: Java heap space` | Heap dump; leak or heap too small |
| `OutOfMemoryError: Metaspace` | Class loader leak; many redeploys; raise `MaxMetaspaceSize` |
| `OutOfMemoryError: unable to create native thread` | Too many threads; check pools and the `ulimit -u` limit |
| Pod `OOMKilled` | Non-heap memory; lower `MaxRAMPercentage` |
| Requests hang | Thread dumps ×3; pool or connection exhaustion |
| 100% CPU | `top -H` plus thread dump; GC threads or app threads |
| `ClassNotFoundException` / `NoSuchMethodError` | Two versions of a library; run `mvn dependency:tree` |
| Slow start | Class loading, large Spring context; check startup logs, consider CDS or AOT |
| Connection pool timeouts | Slow queries, leaked connections, pool too small |

For process-level Linux tools that pair with these, see the
[Linux debugging reference](/docs/sre-skills/incident-response-mastery/linux-debugging-reference).

---

## 16. Practice Projects

| # | Project | Fundamentals practised |
|---|---|---|
| 1 | Run a Spring Boot demo in Docker with heap and dump settings | JVM memory, containers |
| 2 | Cause and diagnose a deadlock with a thread dump | threads, locks |
| 3 | Create a memory leak, find it with a heap dump | references, collections |
| 4 | Load test a service and read the GC log | garbage collection |
| 5 | Record a JFR profile and fix the top CPU hotspot | profiling |
| 6 | Dashboard and alerts: heap, GC pause, error rate, p95 latency | metrics |
| 7 | Health-check tool from use case 12 with JSON output | `HttpClient`, executors |
| 8 | **Final project:** a runbook for a Java service with SLOs, alerts, dashboards, and a game-day where you trigger and fix a leak, a deadlock and a slow dependency | everything above |

---

## 17. Skills Checklist

- [ ] I can explain heap, metaspace, stacks and why a process uses more than `-Xmx`.
- [ ] I can size the JVM inside a container.
- [ ] I can take and read a thread dump, and spot a deadlock.
- [ ] I can capture a heap dump and find a leak.
- [ ] I can read a GC log and decide if GC is the problem.
- [ ] I can find the Java thread behind high CPU.
- [ ] I can record a JFR profile.
- [ ] I can expose and chart JVM and business metrics.
- [ ] I can set up structured logs with a trace ID.
- [ ] I can explain liveness versus readiness.
- [ ] I can compute an error budget.
- [ ] I can make a Java service shut down gracefully.

**Next:** read [Advanced Java for SRE](/docs/role-guides/sre/advanced-java-for-sre).
