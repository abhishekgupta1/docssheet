---
title: "Comprehensive Java Syllabus"
description: "Milestone-by-milestone Java syllabus for SRE, SDET, and SDE: core foundations first, then role-specific tracks."
sidebar_position: 3
level: intermediate
tags: [java, learning-path, sre, sdet, sde]
image: /img/social/java-learning-path.png
---

# Comprehensive Java Syllabus

## For SRE, SDET, and SDE Professionals

**In short:** what to learn in each milestone, with a small project to build and
a checklist to test yourself. Everyone does Milestones 1–7; then you pick a role
track.

:::tip How to use this page
Each milestone has the same parts:

- **In short** – the milestone in one sentence.
- **You will learn** – the goals.
- **Topics** – what to cover, as an outline.
- **Build this** – a small project. The full worked version is in
  [Milestones & Mini-Projects](/docs/learning-path/java/milestones-and-mini-projects).
- **Check yourself** – tick these off before moving on.

The [Learning Path overview](/docs/learning-path/java/implementation-roadmap)
shows how this page fits with the others. For full explanations and code, use
the [Java Comprehensive Guide](/docs/learning-path/java/java-comprehensive-guide).

:::

## Contents

- [Phase 1: Core Java (Milestones 1–7)](#phase-1)
- [Phase 2: Role tracks (Milestones 8–16)](#phase-2)
  - [SDET track](#sdet-track)
  - [SDE track](#sde-track)
  - [SRE track](#sre-track)
- [Time guide](#time-guide)

---

## Phase 1: Core Java {#phase-1}

*Milestones 1–7 · everyone*

---

## Milestone 1: Getting Started & Fundamentals {#milestone-1}

**In short:** install the JDK and Maven, then learn values, types, text, and
`null`.

### You will learn

- How Java code becomes a running program (source → bytecode → JVM)
- Set up a JDK 21+ and a Maven project
- Primitive and reference types, `String`, operators
- Why `==` and `equals` differ for text

### Topics

```text
├─ JDK vs JRE vs JVM; javac, java, jshell
├─ Project layout: src/main/java, src/test/java, pom.xml
├─ Primitives: int, long, double, boolean, char
├─ var, final, constants
├─ String: immutable, equals, StringBuilder, text blocks, formatted()
├─ Operators: integer division, %, overflow, && and ||
├─ Casting and parsing: Integer.parseInt, widening vs narrowing
└─ null, NullPointerException, Optional (first look)
```

### Build this

**Temperature converter**: a class with `celsiusToFahrenheit` and back, plus
tests for freezing, boiling, and negative values.

→ [Milestone 1 project](/docs/learning-path/java/milestones-and-mini-projects#milestone-1)

### Check yourself

- [ ] I can compile and run a class with `javac` and with `java File.java`.
- [ ] I can explain why `7 / 2` is `3`.
- [ ] I compare strings with `equals`.
- [ ] I can explain what `final` guarantees and what it does not.

---

## Milestone 2: Collections & Data Structures {#milestone-2}

**In short:** choose the right container and know how fast each one is.

### You will learn

- Arrays, `List`, `Set`, `Map`, `Queue`/`Deque`
- Sorting with `Comparator`
- The cost of common operations

### Topics

```text
├─ Arrays and Arrays.toString / sort / copyOf
├─ List: ArrayList, LinkedList, List.of (unchangeable)
├─ Set: HashSet, LinkedHashSet, TreeSet
├─ Map: HashMap, LinkedHashMap, TreeMap, merge, computeIfAbsent, getOrDefault
├─ Queue and Deque: ArrayDeque, PriorityQueue
├─ Sorting: Comparator.comparing, thenComparing, reversed
├─ Iteration and ConcurrentModificationException
└─ Speed: ArrayList get O(1), HashSet contains O(1), List contains O(n)
```

### Build this

**Word counter**: read text, count each word, print the top ten.
→ [Milestone 2 project](/docs/learning-path/java/milestones-and-mini-projects#milestone-2)

### Check yourself

- [ ] I can choose between `List`, `Set` and `Map` for a given problem.
- [ ] I can sort by one field, then another.
- [ ] I know why removing from a list inside a for-each loop fails.
- [ ] I can explain what `map.merge(key, 1, Integer::sum)` does.

---

## Milestone 3: Control Flow & Errors {#milestone-3}

**In short:** make decisions, repeat work, and handle failure on purpose.

### You will learn

- `if`, `switch` expressions, pattern matching, loops
- Checked and unchecked exceptions
- Reading and writing files safely

### Topics

```text
├─ if / else, ternary, early return (guard clauses)
├─ switch expressions, multi-label cases, pattern matching for switch
├─ for, for-each, while, break, continue, labels
├─ Exceptions: hierarchy, try / catch / finally
├─ try-with-resources and AutoCloseable
├─ Custom exceptions, chaining (cause), never swallowing errors
├─ java.nio.file: Path, Files.readString, Files.lines, Files.writeString
└─ Validation: fail early with IllegalArgumentException
```

### Build this

**Password validator**: rules (length, digits, symbols), clear error messages,
tests for each rule.

→ [Milestone 3 project](/docs/learning-path/java/milestones-and-mini-projects#milestone-3)

### Check yourself

- [ ] I can tell a checked exception from an unchecked one.
- [ ] I use try-with-resources for anything that must be closed.
- [ ] I write a `switch` expression that covers all cases.
- [ ] My code never has an empty `catch` block.

---

## Milestone 4: Generics & Lambdas {#milestone-4}

**In short:** write code that works for many types and pass behaviour as a value.

### You will learn

- Generic classes and methods
- Lambdas, method references, functional interfaces
- Passing a function into a function

### Topics

```text
├─ Generic methods: static <T> T first(List<T> items)
├─ Generic classes: Box<T>, Pair<A, B>
├─ Bounded types: <T extends Comparable<T>>
├─ Wildcards (? extends T, ? super T) and PECS rule of thumb
├─ Functional interfaces: Function, Predicate, Supplier, Consumer, BiFunction
├─ Lambdas and method references (String::length, this::check)
├─ Effectively final variables
└─ Callable, Runnable, and when each is used
```

### Build this

**Retry helper**: `Retry.withBackoff(attempts, delay, Callable<T>)` with tests that
use a fake action that fails a set number of times.

→ [Milestone 4 project](/docs/learning-path/java/milestones-and-mini-projects#milestone-4)

### Check yourself

- [ ] I can read `static <T> T first(List<T> items)`.
- [ ] I can name five functional interfaces and what they take and return.
- [ ] I know why a lambda cannot change an outside local variable.
- [ ] I can pass a method reference instead of a lambda.

---

## Milestone 5: Object-Oriented Design {#milestone-5}

**In short:** model things with classes, interfaces and records, and keep them
valid.

### You will learn

- Encapsulation, inheritance and composition
- Interfaces, abstract classes, records, enums, sealed types
- `equals`, `hashCode`, `toString`

### Topics

```text
├─ Classes, constructors, private fields, static members
├─ Records and compact constructors
├─ Interfaces and default methods; abstract classes
├─ Composition over inheritance
├─ Enums with fields and methods
├─ Sealed interfaces and exhaustive switch
├─ equals/hashCode contract; toString
├─ Immutability: final fields, List.copyOf, defensive copies
└─ Money as long cents, never double
```

### Build this

**Bank accounts**: `Account` with deposit, withdraw, transfer; overdraft rules;
immutable `Money` record; tests for every rule.

→ [Milestone 5 project](/docs/learning-path/java/milestones-and-mini-projects#milestone-5)

### Check yourself

- [ ] I can say when to use an interface, an abstract class, or a record.
- [ ] I can explain what breaks if `equals` is overridden without `hashCode`.
- [ ] I can make a class immutable.
- [ ] I know why money should not be a `double`.

---

## Milestone 6: Streams, Optional & Files {#milestone-6}

**In short:** process data in pipelines, and handle "maybe missing" values.

### You will learn

- Stream pipelines: filter, map, sorted, collect
- Collectors: `groupingBy`, `counting`, `joining`, `partitioningBy`
- `Optional` done right
- Parsing text, dates and JSON

### Topics

```text
├─ Stream sources: collection.stream(), Stream.of, Files.lines, IntStream.range
├─ Intermediate vs terminal operations; laziness
├─ map, flatMap, filter, distinct, sorted, limit, skip
├─ reduce, sum, average, min, max, count
├─ Collectors: toList (stream.toList()), toMap, groupingBy, counting, joining
├─ Optional: map, orElse, orElseThrow; not as a field or parameter
├─ java.time: LocalDate, Instant, Duration, DateTimeFormatter
├─ Regex: Pattern, Matcher, named groups
└─ JSON with Jackson: readValue, writeValueAsString
```

### Build this

**Log analyzer**: read a log file, count errors per hour, top ten messages, and
the slowest requests.

→ [Milestone 6 project](/docs/learning-path/java/milestones-and-mini-projects#milestone-6)

### Check yourself

- [ ] I can explain why nothing runs until the terminal operation.
- [ ] I can group items and count them with a collector.
- [ ] I know when a method should return `Optional` and when an empty list.
- [ ] I close streams from `Files.lines`.

---

## Milestone 7: Build, Test & Concurrency {#milestone-7}

**In short:** build with Maven, test with JUnit 5, and run work in parallel safely.

### You will learn

- Maven lifecycle and dependencies
- JUnit 5, assertions, parameterised tests
- Threads, executors, `CompletableFuture`, virtual threads
- Thread safety

### Topics

```text
├─ Maven: pom.xml, dependencies, scopes, mvn test / package / verify
├─ JUnit 5: @Test, @BeforeEach, @ParameterizedTest, assertThrows, @Nested
├─ Mockito basics and "do not mock what you own"
├─ Threads vs executors; ExecutorService, Future, invokeAll
├─ CompletableFuture: supplyAsync, thenApply, allOf, exceptionally
├─ Virtual threads (Java 21): when they help
├─ Race conditions; synchronized, volatile, AtomicInteger, ConcurrentHashMap
├─ Timeouts on everything that waits
└─ JVM basics: heap, stack, garbage collection
```

### Build this

**Concurrent health checker**: check a list of URLs in parallel through an
interface, with timeouts, tested with a fake.

→ [Milestone 7 project](/docs/learning-path/java/milestones-and-mini-projects#milestone-7)

### Check yourself

- [ ] I can explain a race condition and two ways to prevent it.
- [ ] I can run tasks in parallel and collect results with a timeout.
- [ ] I can write a test that needs no network by using an interface and a fake.
- [ ] `mvn test` passes for all seven projects.

---

## End of Phase 1 checkpoint

- [ ] Seven projects in one repository, each with tests.
- [ ] I can explain when to use each collection.
- [ ] I can read a stack trace and find the line that caused it.
- [ ] I have read [Coding Best Practices](/docs/fundamentals/java/coding-best-practices).

---

## Phase 2: Choose Your Role Track {#phase-2}

*Milestones 8–16 · pick one track, or do all three over time*

| Track | Milestones | Focus | Start with |
|---|---|---|---|
| **SDET** | 8–10 | Automated tests and test frameworks | [Java for SDET](/docs/role-guides/sdet/java-for-sdet) |
| **SDE** | 11–13 | Building services and APIs | [Java for SDE](/docs/role-guides/sde/java-for-sde) |
| **SRE** | 14–16 | Running and debugging JVM systems | [Java for SRE](/docs/role-guides/sre/java-for-sre) |

---

## SDET Track: Test Automation {#sdet-track}

### Milestone 8: Unit tests, fixtures, mocks {#milestone-8}

**In short:** write fast, readable tests, and replace slow dependencies.

**Topics:** Arrange-Act-Assert; `@BeforeEach`; `@ParameterizedTest` with
`@CsvSource` and `@MethodSource`; Mockito stubs and `verify`; AssertJ.

**Build this:** tests for your Milestone 5 and 7 projects, with a mocked clock and
a fake HTTP client.

**Check yourself**

- [ ] Each test checks one behaviour and has a clear name.
- [ ] I can mock an interface and verify a call.
- [ ] I know what not to mock.

### Milestone 9: API and UI automation {#milestone-9}

**In short:** test through HTTP and the browser.

**Topics:** Rest Assured request specifications; JSON path assertions; Selenium
page objects; explicit waits; test data builders.

**Build this:** an API suite for a public demo API, and a page-object framework for a
demo website.

**Check yourself**

- [ ] I have no `Thread.sleep` in tests.
- [ ] Locators are stable (IDs or test attributes, not long XPath).
- [ ] Tests do not depend on each other.

### Milestone 10: Frameworks, reports and CI {#milestone-10}

**In short:** make the suite run unattended and produce a report.

**Topics:** tags and filtering; parallel execution; Surefire and Failsafe; reports;
GitHub Actions; environment-based configuration. Then
[Advanced Java for SDET](/docs/role-guides/sdet/advanced-java-for-sdet):
Testcontainers, contract tests, mutation testing, flaky-test control.

**Build this:** the full automation suite for one application, running in CI.

**Check yourself**

- [ ] The suite runs in CI on every pull request.
- [ ] Secrets come from environment variables.
- [ ] I can find and fix a flaky test.

---

## SDE Track: Building Services {#sde-track}

### Milestone 11: Models, APIs and persistence {#milestone-11}

**In short:** build a validated REST API on top of a database.

**Topics:** records as DTOs; Bean Validation; Spring Boot controllers; error
handling with `@RestControllerAdvice`; JPA repositories; transactions.

**Build this:** a to-do or orders API with validation, a database and tests.

**Check yourself**

- [ ] Invalid input returns 400 with a clear message.
- [ ] No SQL is built by joining strings.
- [ ] Business rules live in the domain, not the controller.

### Milestone 12: Design, resilience and concurrency {#milestone-12}

**In short:** make the service testable and resilient.

**Topics:** dependency injection through constructors; retry with backoff;
timeouts; calling services in parallel with virtual threads; caching with Caffeine.

**Build this:** a checkout service with a payment gateway interface, fake and real
implementations, retry, and a cache.

**Check yourself**

- [ ] Each outbound call has a timeout.
- [ ] I only retry safe calls.
- [ ] I can test the service without the network.

### Milestone 13: Shipping to production {#milestone-13}

**In short:** package, secure, and deploy safely.

**Topics:** runnable JAR and Docker image; health checks and metrics; graceful
shutdown; password hashing; secrets handling. Then
[Advanced Java for SDE](/docs/role-guides/sde/advanced-java-for-sde): libraries,
deployment strategies, Kafka, JVM tuning, security.

**Build this:** the service from Milestone 12 in a Docker image with CI, health
checks and a rolling-deploy plan.

**Check yourself**

- [ ] The image runs as a non-root user.
- [ ] `/actuator/health` shows readiness and liveness.
- [ ] I can explain how to roll back.

---

## SRE Track: Running Java Systems {#sre-track}

### Milestone 14: JVM internals for operators {#milestone-14}

**In short:** know where memory goes and how to size a container.

**Topics:** heap, metaspace, stacks; `MaxRAMPercentage`; `OOMKilled` vs
`OutOfMemoryError`; GC basics and GC logs.

**Build this:** run a demo service in Docker, tune it, and read its GC log.

**Check yourself**

- [ ] I can explain why a process uses more memory than `-Xmx`.
- [ ] I can tell a heap OOM from a container OOM.

### Milestone 15: Diagnosing incidents {#milestone-15}

**In short:** find the cause of hangs, leaks and high CPU.

**Topics:** `jcmd` thread dumps; heap dumps and Eclipse MAT; `top -H` plus thread
dump; JDK Flight Recorder.

**Build this:** cause a deadlock, a memory leak and a CPU loop in a demo app, and
diagnose each one.

**Check yourself**

- [ ] I take three dumps, seconds apart, before concluding.
- [ ] I can find the owner of a lock in a dump.
- [ ] I can find the leaking object in a heap dump.

### Milestone 16: Observability and reliability {#milestone-16}

**In short:** make the service visible and keep it within its SLO.

**Topics:** Micrometer and Prometheus; structured logs and trace IDs; health
probes; SLOs and error budgets. Then
[Advanced Java for SRE](/docs/role-guides/sre/advanced-java-for-sre):
OpenTelemetry, resilience patterns, ZGC, startup time, capacity planning.

**Build this:** dashboards, alerts and a runbook for one Java service, plus a game
day.

**Check yourself**

- [ ] I have alerts on symptoms (errors, latency), not only on causes.
- [ ] I can compute an error budget.
- [ ] I can trace a slow request across two services.

---

## Time guide {#time-guide}

| Phase | Milestones | Part-time (6–8 h per week) |
|---|---|---|
| Core Java | 1–7 | 8–10 weeks |
| One role track | 3 milestones | 4–6 weeks |
| Final project | – | 2 weeks |

One milestone done well beats four rushed. If you already know Java, still build
each project and write the tests.
