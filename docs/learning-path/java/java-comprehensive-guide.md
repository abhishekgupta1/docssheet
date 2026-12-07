---
title: "Java Comprehensive Guide"
description: "The full Java learning path in one document: objectives, topics with code, gotchas, mini-projects, role tracks, and troubleshooting."
sidebar_position: 4
level: intermediate
tags: [java, learning-path, sre, sdet, sde]
image: /img/social/java-learning-path.png
---

# Java Comprehensive Guide

## For SRE, SDET, and SDE Professionals

**In short:** one long document that teaches Java from the first program to a
role-specific final project. Each milestone has objectives, explanations with
code, common mistakes, a project, and a way to check yourself.

## Table of Contents

- [How to use this guide](#how-to-use)
- [Learning journey](#journey)
- [Phase 1: Core Java](#phase-1)
  - [Milestone 1: Getting started](#milestone-1)
  - [Milestone 2: Collections](#milestone-2)
  - [Milestone 3: Control flow and errors](#milestone-3)
  - [Milestone 4: Generics and lambdas](#milestone-4)
  - [Milestone 5: Object-oriented design](#milestone-5)
  - [Milestone 6: Streams, Optional and files](#milestone-6)
  - [Milestone 7: Build, test and concurrency](#milestone-7)
- [End of Phase 1 checkpoint](#checkpoint)
- [Phase 2: Choose your path](#phase-2)
- [Troubleshooting](#troubleshooting)

---

## How to Use This Guide {#how-to-use}

| If you want to… | Open |
|---|---|
| Learn in a sensible order, with explanations | **This page** |
| A shorter outline to track progress | [Comprehensive Syllabus](/docs/learning-path/java/comprehensive-syllabus) |
| Complete worked projects with tests | [Milestones & Mini-Projects](/docs/learning-path/java/milestones-and-mini-projects) |
| Plain-words definitions, level by level | [Java Fundamentals](/docs/fundamentals/java/fundamentals-basic-to-advanced) |
| Quick syntax lookup | [Quick Reference](/docs/fundamentals/java/java-quick-reference) |
| JVM internals and interview questions | [Java: The Complete Guide](/docs/sdet-skills/java/java-guide) |

Every milestone follows **learn → build → test → commit**. Use Java 21 or newer
and Maven. A new project is described in the
[project setup](/docs/learning-path/java/milestones-and-mini-projects#setup).

## Learning Journey {#journey}

```text
Phase 1: Core Java (everyone)
  M1 Basics → M2 Collections → M3 Errors → M4 Generics/Lambdas
  → M5 OOP → M6 Streams → M7 Build/Test/Concurrency
                                │
Phase 2: Pick a track           ▼
  SDET: M8–10    SDE: M11–13    SRE: M14–16
```

### Key success factors

- **Type the code.** Do not copy and paste. Typing makes you notice details.
- **Write the test first or straight after.** If a test is hard to write, the
  design needs work.
- **Read errors from the top.** The first compiler error is usually the real one.
- **Commit after each milestone** with a clear message.
- **Use `jshell`** to try one line without a whole program.

---

## PHASE 1: CORE JAVA {#phase-1}

*Milestones 1–7 · everyone*

---

## Milestone 1: Getting Started {#milestone-1}

### Learning objectives

- Explain how source code becomes a running program.
- Create and run a Maven project with a test.
- Use primitives, `String`, and operators correctly.
- Avoid the most common beginner traps (`==` on strings, integer division).

### Topics

#### 1.1 From source to running program

```text
Main.java  --javac-->  Main.class (bytecode)  --java-->  JVM runs it
```

Bytecode runs on any machine with a JVM. That is "write once, run anywhere".

```bash
javac Main.java && java Main     # two steps
java Main.java                   # one step for a single file
jshell                           # interactive
```

#### 1.2 Types and variables

```java
int count = 10;
long big = 3_000_000_000L;          // 'L' needed beyond int range
double ratio = 0.75;
boolean ready = true;
char grade = 'A';
String name = "Asha";
var items = new ArrayList<String>(); // compiler infers the type
final double TAX = 0.18;             // cannot be reassigned
```

#### 1.3 Text

```java
String s = "Hello";
s.length();                          // 5
s.substring(1, 3);                   // "el"
s.equalsIgnoreCase("hello");         // true
"a,b,c".split(",");                  // ["a", "b", "c"]
String.join("-", "a", "b");          // "a-b"

StringBuilder sb = new StringBuilder();
for (int i = 0; i < 3; i++) sb.append(i).append(',');
sb.toString();                       // "0,1,2,"
```

#### 1.4 Numbers

```java
7 / 2;                 // 3     integer division
7 / 2.0;               // 3.5
-7 % 3;                // -1    sign follows the first number
Math.floorMod(-7, 3);  // 2     the "mathematical" modulo
Integer.MAX_VALUE + 1; // -2147483648  overflow wraps silently
Math.addExact(Integer.MAX_VALUE, 1);   // throws ArithmeticException instead
0.1 + 0.2;             // 0.30000000000000004  binary floating point
```

### Key gotchas

| Mistake | Fix |
|---|---|
| `if (a == b)` on strings | Use `a.equals(b)` |
| `double` for money | Use `long` cents or `BigDecimal` |
| `int` overflow in totals | Use `long`, or `Math.addExact` |
| `NullPointerException` | Check inputs early; return `Optional` or empty collections |
| `char + int` surprises | `'a' + 1` is `98`, an `int` |

### Mini-project: Temperature converter

Build a `Temperature` class with `toFahrenheit(double c)` and `toCelsius(double f)`.
A `main` method reads a value and a unit from arguments and prints the result.

```java
public final class Temperature {
    private Temperature() {}
    public static double toFahrenheit(double c) { return c * 9 / 5 + 32; }
    public static double toCelsius(double f)    { return (f - 32) * 5 / 9; }
}
```

```java
@ParameterizedTest
@CsvSource({"0,32", "100,212", "-40,-40"})
void convertsToFahrenheit(double c, double f) {
    assertEquals(f, Temperature.toFahrenheit(c), 0.001);
}
```

Full version: [Milestone 1 project](/docs/learning-path/java/milestones-and-mini-projects#milestone-1).

### Deliverables checklist

- [ ] Maven project builds with `mvn test`.
- [ ] Converter class with tests for freezing, boiling, and negative values.
- [ ] README line describing how to run it.
- [ ] First git commit.

### Assessment

- [ ] I can say what `javac` and `java` each do.
- [ ] I can explain integer division and overflow.
- [ ] I can say why `0.1 + 0.2 != 0.3`.

---

## Milestone 2: Collections {#milestone-2}

### Learning objectives

- Pick the right collection for a job.
- Count, group and sort data with `Map` and `Comparator`.
- Explain the cost of common operations.

### Topics

#### 2.1 List, Set, Map

```java
List<String> list = new ArrayList<>(List.of("b", "a", "b"));   // ordered, duplicates ok
Set<String> set = new TreeSet<>(list);                         // sorted, unique: [a, b]
Map<String, Integer> map = new HashMap<>();                    // key -> value
```

| Collection | Order | Duplicates | `contains` cost |
|---|---|---|---|
| `ArrayList` | insertion | yes | O(n) |
| `HashSet` | none | no | O(1) |
| `LinkedHashSet` | insertion | no | O(1) |
| `TreeSet` | sorted | no | O(log n) |
| `HashMap` (key lookup) | none | keys unique | O(1) |

`O(1)` means the time does not grow with size. `O(n)` means it grows with size.

#### 2.2 Map patterns you will use daily

```java
Map<String, Integer> counts = new HashMap<>();
for (String w : words) counts.merge(w, 1, Integer::sum);           // count

Map<String, List<String>> groups = new HashMap<>();
groups.computeIfAbsent("fruit", k -> new ArrayList<>()).add("apple");  // group

int n = counts.getOrDefault("kiwi", 0);                            // safe read
```

#### 2.3 Sorting

```java
record Person(String name, int age) {}
List<Person> people = new ArrayList<>(List.of(
        new Person("Ravi", 25), new Person("Asha", 30), new Person("Anil", 25)));

people.sort(Comparator.comparingInt(Person::age)
                      .thenComparing(Person::name));
// Anil 25, Ravi 25, Asha 30
```

#### 2.4 Top N from counts

```java
counts.entrySet().stream()
      .sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
      .limit(10)
      .forEach(e -> System.out.println(e.getKey() + ": " + e.getValue()));
```

### Key gotchas

| Mistake | Result | Fix |
|---|---|---|
| Removing from a list inside for-each | `ConcurrentModificationException` | `list.removeIf(...)` or an `Iterator` |
| Changing a `List.of(...)` | `UnsupportedOperationException` | Copy it: `new ArrayList<>(List.of(...))` |
| Using a mutable object as a map key, then changing it | Entry is "lost" | Use immutable keys (strings, records) |
| `list.contains` in a hot loop | Slow on big lists | Use a `HashSet` |
| Assuming `HashMap` keeps order | Random-looking order | Use `LinkedHashMap` or `TreeMap` |

### Mini-project: Word counter

Read a text file (or a string), split into lowercase words, count them, and print
the top ten with counts. Ignore punctuation.

```java
static Map<String, Integer> count(String text) {
    Map<String, Integer> counts = new HashMap<>();
    for (String w : text.toLowerCase().split("\\W+")) {
        if (!w.isBlank()) counts.merge(w, 1, Integer::sum);
    }
    return counts;
}
```

Test with an empty string, repeated words, mixed case, and punctuation.

### Deliverables checklist

- [ ] `WordCounter` class, tests for four inputs.
- [ ] Top-N output sorted by count, then alphabetically.
- [ ] A short note on why you chose `HashMap`.

### Assessment

- [ ] Given a problem, I can name the right collection and say why.
- [ ] I can sort by two fields.
- [ ] I can explain `O(1)` versus `O(n)` in plain words.

---

## Milestone 3: Control Flow and Errors {#milestone-3}

### Learning objectives

- Write clear decisions and loops.
- Choose between checked and unchecked exceptions.
- Read and write files safely.

### Topics

#### 3.1 Decisions

```java
String kind = switch (statusCode / 100) {
    case 2 -> "success";
    case 4 -> "client error";
    case 5 -> "server error";
    default -> "other";
};
```

Guard clauses keep code flat:

```java
static String check(String password) {
    if (password == null)       return "missing";
    if (password.length() < 8)  return "too short";
    return "ok";
}
```

#### 3.2 Exceptions

```text
Throwable
├─ Error                      (JVM problems: OutOfMemoryError. Do not catch.)
└─ Exception
   ├─ IOException, SQLException     <- checked: must catch or declare
   └─ RuntimeException              <- unchecked: usually a bug
      ├─ IllegalArgumentException
      ├─ IllegalStateException
      └─ NullPointerException
```

Rules:

- Throw `IllegalArgumentException` for bad inputs and `IllegalStateException` for
  a call at the wrong time.
- Catch the most specific exception you can handle. Do not catch `Exception`
  just to hide a problem.
- Keep the cause when wrapping: `new MyException("msg", cause)`.
- Close resources with try-with-resources.

```java
static List<String> readLines(Path file) {
    try (var lines = Files.lines(file)) {
        return lines.toList();
    } catch (IOException e) {
        throw new UncheckedIOException("Cannot read " + file, e);
    }
}
```

#### 3.3 Custom exceptions

```java
public class InvalidPasswordException extends RuntimeException {
    private final List<String> problems;
    public InvalidPasswordException(List<String> problems) {
        super("Invalid password: " + String.join("; ", problems));
        this.problems = List.copyOf(problems);
    }
    public List<String> problems() { return problems; }
}
```

### Key gotchas

| Mistake | Fix |
|---|---|
| `catch (Exception e) { }` empty | Handle it, log it, or rethrow |
| `finally` that returns or throws | Never return from `finally` |
| Catching `Throwable` | Catch specific exceptions |
| Losing the cause | Pass `e` as the cause |
| Using exceptions for normal flow | Return `Optional` or a result type |

### Mini-project: Password validator

Check a password against rules (at least 8 characters, a digit, an upper-case
letter, a symbol). Return **all** failed rules, not only the first.

```java
public static List<String> validate(String pw) {
    List<String> problems = new ArrayList<>();
    if (pw == null || pw.length() < 8) problems.add("at least 8 characters");
    if (pw == null || pw.chars().noneMatch(Character::isDigit)) problems.add("a digit");
    if (pw == null || pw.chars().noneMatch(Character::isUpperCase)) problems.add("an upper-case letter");
    return problems;
}
```

### Deliverables checklist

- [ ] Validator returning a list of problems.
- [ ] A custom exception used by a `requireValid` method.
- [ ] Tests for `null`, empty, each rule alone, and a valid password.

### Assessment

- [ ] I can tell checked from unchecked and give an example of each.
- [ ] I use try-with-resources.
- [ ] I can explain why I never leave a `catch` empty.

---

## Milestone 4: Generics and Lambdas {#milestone-4}

### Learning objectives

- Read and write generic code.
- Use lambdas and method references.
- Pass behaviour into a method.

### Topics

#### 4.1 Generics

```java
static <T> T firstOrDefault(List<T> items, T fallback) {
    return items.isEmpty() ? fallback : items.get(0);
}

static <T extends Comparable<T>> T max(List<T> items) {
    T best = items.get(0);
    for (T t : items) if (t.compareTo(best) > 0) best = t;
    return best;
}
```

Wildcards: use `List<? extends Number>` to **read** numbers from a list of any
number type, and `List<? super Integer>` to **write** integers into a list.
(Producer Extends, Consumer Super.)

Generics are erased at run time, so `new T()` and `instanceof List<String>` are not allowed.

#### 4.2 Lambdas and functional interfaces

```java
Function<String, Integer> length = String::length;
Predicate<String> isLong = s -> s.length() > 5;
Supplier<LocalDate> today = LocalDate::now;
BiFunction<Integer, Integer, Integer> add = Integer::sum;
UnaryOperator<String> upper = String::toUpperCase;

Predicate<String> both = isLong.and(s -> s.startsWith("a"));
Function<String, String> pipeline = ((Function<String, String>) String::trim).andThen(String::toUpperCase);
```

#### 4.3 Writing your own functional interface

```java
@FunctionalInterface
interface Validator<T> {
    boolean isValid(T value);
    default Validator<T> and(Validator<T> other) { return v -> isValid(v) && other.isValid(v); }
}
```

#### 4.4 Behaviour as a parameter: retry

```java
public static <T> T withBackoff(int attempts, Duration firstDelay, Callable<T> action)
        throws Exception {
    Duration delay = firstDelay;
    for (int attempt = 1; ; attempt++) {
        try {
            return action.call();
        } catch (Exception e) {
            if (attempt >= attempts) throw e;
            Thread.sleep(delay.toMillis());
            delay = delay.multipliedBy(2);
        }
    }
}
```

### Key gotchas

| Mistake | Fix |
|---|---|
| Changing an outside variable inside a lambda | Use an `AtomicInteger` or restructure |
| Raw types (`List` without `<T>`) | Always give the type |
| Long, nested lambdas | Move the body into a named method and use `this::method` |
| Checked exceptions inside lambdas | Wrap in a helper or use `Callable` |

### Mini-project: Retry helper

Build `Retry.withBackoff`. Test with a fake action that fails twice and then
succeeds, and one that always fails. To keep tests fast, accept a `Sleeper`
interface so the test does not really sleep.

### Deliverables checklist

- [ ] Generic `Retry` helper.
- [ ] Tests: succeeds first time, succeeds on the third try, fails after N attempts.
- [ ] Injectable sleeper so tests run instantly.

### Assessment

- [ ] I can read a generic method signature.
- [ ] I can pick the right functional interface.
- [ ] I can say why an outside variable must be effectively final.

---

## Milestone 5: Object-Oriented Design {#milestone-5}

### Learning objectives

- Design small, valid classes.
- Choose between interface, abstract class and record.
- Implement `equals` and `hashCode` correctly.

### Topics

#### 5.1 Classes and encapsulation

```java
public class Account {
    private final String id;
    private long balanceCents;

    public Account(String id, long openingCents) {
        if (openingCents < 0) throw new IllegalArgumentException("opening balance cannot be negative");
        this.id = Objects.requireNonNull(id);
        this.balanceCents = openingCents;
    }

    public void withdraw(long cents) {
        if (cents <= 0) throw new IllegalArgumentException("amount must be positive");
        if (cents > balanceCents) throw new InsufficientFundsException(id, cents, balanceCents);
        balanceCents -= cents;
    }
}
```

The constructor and methods protect the **invariant**: balance is never negative.

#### 5.2 Records, enums and sealed types

```java
record Money(long cents) {
    Money {
        if (cents < 0) throw new IllegalArgumentException("negative");
    }
    Money plus(Money o) { return new Money(Math.addExact(cents, o.cents)); }
}

enum Level {
    LOW(1), HIGH(3);
    private final int weight;
    Level(int weight) { this.weight = weight; }
    int weight() { return weight; }
}

sealed interface Shape permits Circle, Rect {}
record Circle(double r) implements Shape {}
record Rect(double w, double h) implements Shape {}

static double area(Shape s) {
    return switch (s) {
        case Circle c -> Math.PI * c.r() * c.r();
        case Rect r   -> r.w() * r.h();
    };
}
```

#### 5.3 Interface or abstract class?

| Use | When |
|---|---|
| **Interface** | You describe a capability; many unrelated classes can have it |
| **Abstract class** | Related classes share state or code |
| **Record** | A simple, immutable carrier of data |
| **Enum** | A fixed, known set of values |

Prefer **composition** (an object holds another object) over inheritance. Deep
class trees are hard to change.

#### 5.4 equals and hashCode

```java
@Override public boolean equals(Object o) {
    return o instanceof Customer c && id.equals(c.id);
}
@Override public int hashCode() { return id.hashCode(); }
```

Two equal objects **must** return the same `hashCode`. Without that, a `HashSet`
may hold "duplicates" and a `HashMap` may not find the key. Records generate both.

### Key gotchas

| Mistake | Fix |
|---|---|
| Public mutable fields | Private fields and methods |
| Returning an internal `List` | Return `List.copyOf(...)` or an unmodifiable view |
| `equals` without `hashCode` | Always pair them, or use a record |
| Inheriting just for reuse | Use composition |
| `double` for money | `long` cents or `Money` record |

### Mini-project: Bank accounts

Build `Account`, `Money` and a `Bank` that supports `deposit`, `withdraw` and
`transfer`. A transfer must either fully happen or not happen at all.

```java
public void transfer(Account from, Account to, Money amount) {
    from.withdraw(amount);       // throws before anything changes if funds are short
    to.deposit(amount);
}
```

Test overdraft, zero or negative amounts, transfer to the same account, and
currency or rounding rules you choose.

### Deliverables checklist

- [ ] `Account`, `Money`, and custom exceptions.
- [ ] Tests for every rule, including the failure paths.
- [ ] A short design note: what is immutable, and why.

### Assessment

- [ ] I can explain the `equals` and `hashCode` contract.
- [ ] I can make a class immutable.
- [ ] I can say when I would use each of: interface, abstract class, record, enum.

---

## Milestone 6: Streams, Optional and Files {#milestone-6}

### Learning objectives

- Write readable stream pipelines.
- Use `Optional` correctly.
- Read files, parse text and dates.

### Topics

#### 6.1 Stream pipelines

```java
record Entry(String level, String message, Duration took) {}

List<String> topErrors = entries.stream()
        .filter(e -> e.level().equals("ERROR"))
        .map(Entry::message)
        .distinct()
        .sorted()
        .limit(10)
        .toList();

Map<String, Long> byLevel = entries.stream()
        .collect(Collectors.groupingBy(Entry::level, Collectors.counting()));

OptionalDouble avg = entries.stream().mapToLong(e -> e.took().toMillis()).average();
```

A stream is **lazy**: nothing runs until a terminal operation (`toList`,
`collect`, `count`, `forEach`). A stream can be used only once.

#### 6.2 Optional

```java
Optional<User> find(String id);              // return type: "might not exist"

String name = find("42").map(User::name).orElse("unknown");
User u = find("42").orElseThrow(() -> new NotFoundException("42"));
```

Do not use `Optional` for fields, parameters, or collections (return an empty
list instead). Never call `get()` without checking.

#### 6.3 Files and dates

```java
try (Stream<String> lines = Files.lines(Path.of("app.log"))) {
    long errors = lines.filter(l -> l.contains(" ERROR ")).count();
}

Instant start = Instant.parse("2025-03-14T10:15:30Z");
Duration d = Duration.between(start, start.plusSeconds(90));   // PT1M30S
LocalDate.parse("2025-03-14").plusDays(30);
DateTimeFormatter f = DateTimeFormatter.ofPattern("dd MMM yyyy");
```

#### 6.4 Regex

```java
Pattern p = Pattern.compile("^(?<time>\\S+) (?<level>[A-Z]+) (?<msg>.*)$");
Matcher m = p.matcher("2025-03-14T10:15:30Z ERROR disk full");
if (m.matches()) System.out.println(m.group("level"));   // ERROR
```

### Key gotchas

| Mistake | Fix |
|---|---|
| Using a stream twice | Create a new stream each time |
| Side effects in `map` or `filter` | Keep them pure; use `forEach` at the end |
| Not closing `Files.lines` | try-with-resources |
| `Optional.get()` with no check | `orElse`, `orElseThrow`, `ifPresent` |
| Parallel streams by default | Measure first; usually not needed |
| `SimpleDateFormat` | Use `java.time` |

### Mini-project: Log analyzer

Parse a log file into `Entry` records, then report errors per hour, the ten most
common error messages and the five slowest requests. Skip malformed lines and
count them.

### Deliverables checklist

- [ ] Parser with regex and tests for good and malformed lines.
- [ ] Report built only with stream collectors.
- [ ] A sample log file in `src/test/resources`.

### Assessment

- [ ] I can explain lazy evaluation.
- [ ] I can group and count with a collector.
- [ ] I can choose between `Optional` and an empty list.

---

## Milestone 7: Build, Test and Concurrency {#milestone-7}

### Learning objectives

- Use Maven's lifecycle and dependencies.
- Write unit tests with JUnit 5.
- Run work in parallel without data races.

### Topics

#### 7.1 Maven essentials

```bash
mvn clean test        # compile and run tests
mvn package           # build the JAR
mvn verify            # also runs integration tests
mvn dependency:tree   # see which libraries you pull in, and why
```

Dependency scopes: `compile` (default), `test` (only tests), `provided` (the
runtime supplies it).

#### 7.2 JUnit 5 and a fake

```java
interface HttpClientPort { int status(String url) throws IOException; }

class HealthChecker {
    private final HttpClientPort http;
    HealthChecker(HttpClientPort http) { this.http = http; }

    boolean isUp(String url) {
        try { return http.status(url) < 400; }
        catch (IOException e) { return false; }
    }
}

class HealthCheckerTest {
    @Test
    void reportsDownWhenCallFails() {
        HttpClientPort failing = url -> { throw new IOException("timeout"); };
        assertFalse(new HealthChecker(failing).isUp("http://x"));
    }
}
```

#### 7.3 Threads, executors, futures

```java
try (var pool = Executors.newFixedThreadPool(8)) {
    List<Future<Boolean>> results = new ArrayList<>();
    for (String url : urls) results.add(pool.submit(() -> checker.isUp(url)));

    for (Future<Boolean> f : results) {
        boolean up = f.get(3, TimeUnit.SECONDS);       // always a timeout
    }
}
```

```java
CompletableFuture<Integer> total = CompletableFuture
        .supplyAsync(() -> fetchA())
        .thenCombine(CompletableFuture.supplyAsync(() -> fetchB()), Integer::sum)
        .orTimeout(2, TimeUnit.SECONDS);
```

Virtual threads (Java 21): `Executors.newVirtualThreadPerTaskExecutor()`. They
are ideal for tasks that mostly wait (network calls). They do not speed up
CPU-heavy work.

#### 7.4 Thread safety

```java
// Broken: two threads can both read 5 and both write 6
int counter = 0;
counter++;

// Fixes
AtomicInteger atomic = new AtomicInteger();
atomic.incrementAndGet();

Map<String, Integer> safe = new ConcurrentHashMap<>();
safe.merge("key", 1, Integer::sum);
```

Best approach: **share nothing**, or share only immutable objects.

### Key gotchas

| Mistake | Fix |
|---|---|
| `Thread.sleep` in tests | Inject a clock or sleeper; poll with Awaitility |
| Tests that need the network | Put the call behind an interface and fake it |
| Unbounded `new Thread` per task | Use an executor |
| No timeout on `Future.get` | Always pass one |
| Shared non-thread-safe `HashMap` | `ConcurrentHashMap`, or avoid sharing |
| Swallowing `InterruptedException` | Restore the flag: `Thread.currentThread().interrupt()` |

### Mini-project: Concurrent health checker

Check a list of URLs in parallel and print a table: URL, up or down, time taken.
Exit with a non-zero code if any are down.

### Deliverables checklist

- [ ] `HealthChecker` behind an interface, with a real implementation using
  `java.net.http.HttpClient`.
- [ ] Tests with a fake: all up, one down, one slow (timeout).
- [ ] Parallel run with a thread pool or virtual threads.
- [ ] `mvn test` passes for all seven projects.

### Assessment

- [ ] I can explain a race condition and prevent one two ways.
- [ ] I can run tasks in parallel and set a timeout.
- [ ] I can test code that makes network calls without a network.

---

## END OF PHASE 1 CHECKPOINT {#checkpoint}

### Cumulative skills

| Area | You can… |
|---|---|
| Language | Use types, collections, generics, lambdas, records, streams |
| Design | Build small, valid classes behind interfaces |
| Errors | Throw, catch, wrap, and close resources correctly |
| Testing | Write unit tests, parametrised tests and fakes |
| Concurrency | Run parallel tasks with timeouts and thread-safe data |
| Tools | Build with Maven, debug with `jshell` and a debugger |

### Portfolio checkpoint

```text
java-mastery/
├── pom.xml
├── README.md             # one line per milestone
└── src/
    ├── main/java/com/example/m1 … m7/
    └── test/java/com/example/m1 … m7/
```

### Ready for Phase 2 when

- [ ] All seven projects build and pass.
- [ ] You can explain one design choice in each.
- [ ] You have read [Coding Best Practices](/docs/fundamentals/java/coding-best-practices).

---

## PHASE 2: Choose Your Professional Path {#phase-2}

*Milestones 8–16*

| Track | Milestones | Read first | Then |
|---|---|---|---|
| **SDET** | 8–10 | [Java for SDET](/docs/role-guides/sdet/java-for-sdet) | [Advanced Java for SDET](/docs/role-guides/sdet/advanced-java-for-sdet) |
| **SDE** | 11–13 | [Java for SDE](/docs/role-guides/sde/java-for-sde) | [Advanced Java for SDE](/docs/role-guides/sde/advanced-java-for-sde) |
| **SRE** | 14–16 | [Java for SRE](/docs/role-guides/sre/java-for-sre) | [Advanced Java for SRE](/docs/role-guides/sre/advanced-java-for-sre) |

Details, topics and checklists for each track milestone are in the
[Comprehensive Syllabus](/docs/learning-path/java/comprehensive-syllabus#phase-2).

### SDET Track: Milestones 8–10

| Milestone | You build | Key skills |
|---|---|---|
| 8 | Tests for your earlier projects | JUnit 5, fixtures, Mockito, AssertJ, `@ParameterizedTest` |
| 9 | An API suite and a page-object UI framework | Rest Assured, Selenium, waits, test data builders |
| 10 | A full suite running in CI with reports | Tags, parallel runs, Testcontainers, flaky-test control |

**Final project:** a complete automation suite for one application: unit, API and
UI tests, test data builders, parallel runs, a CI pipeline, and a report.

**Assessment**

- [ ] Suite runs on every pull request.
- [ ] No fixed sleeps; failures are explained by the report.
- [ ] Test data is created and removed by the tests.

### SDE Track: Milestones 11–13

| Milestone | You build | Key skills |
|---|---|---|
| 11 | A validated REST API with a database | Spring Boot, records, JPA, transactions |
| 12 | A checkout service with fakes, retry and cache | Dependency injection, resilience, virtual threads |
| 13 | A Docker image with CI and health checks | Packaging, security, graceful shutdown |

**Final project:** a small shop service: authentication, database, tests, a
Docker image, health checks, metrics, and CI.

**Assessment**

- [ ] Invalid input gets a clear 400 response.
- [ ] Every outbound call has a timeout.
- [ ] I can explain the rollback plan.

### SRE Track: Milestones 14–16

| Milestone | You build | Key skills |
|---|---|---|
| 14 | A tuned container for a Java service | Heap and non-heap memory, GC logs |
| 15 | Diagnoses of a deadlock, a leak and a CPU loop | `jcmd`, heap dumps, MAT, JFR |
| 16 | Dashboards, alerts, SLOs and a runbook | Micrometer, Prometheus, OpenTelemetry |

**Final project:** a runbook and game day for a Java service: you inject a
memory leak, a deadlock and a slow dependency, then find and fix each.

**Assessment**

- [ ] I can tell `OOMKilled` from `OutOfMemoryError`.
- [ ] Alerts are based on user-visible symptoms.
- [ ] I can compute an error budget.

---

## Troubleshooting {#troubleshooting}

| Problem | What to do |
|---|---|
| Code will not compile | Read the **first** error only; later ones are often caused by it |
| `mvn test` finds no tests | Class names end in `Test`, sit under `src/test/java`, and use `org.junit.jupiter.api.Test` |
| `ClassNotFoundException` / `NoSuchMethodError` | Two versions of a library; run `mvn dependency:tree` |
| `release version 21 not supported` | Your JDK is older than 21; check `java -version` and `JAVA_HOME` |
| `NullPointerException` | The message names the null variable; trace back to where it was set |
| Test passes alone but fails in the suite | Tests share state; make each test create its own data |
| Program hangs | Take a thread dump with `jcmd <pid> Thread.print` |
| `OutOfMemoryError` | Find what grows (a collection that is never cleared); take a heap dump |
| Milestone feels too hard | Re-read its topics, and run each example alone in `jshell` |

### Helpful tools

| Tool | What it does |
|---|---|
| IntelliJ IDEA Community | Free editor with Java-aware hints and a test runner |
| `jshell` | Try any snippet instantly |
| SDKMAN! | Install and switch Java versions |
| VisualVM / JDK Mission Control | Look inside a running JVM |

### Books to read alongside

*Effective Java* (Joshua Bloch) for idiomatic Java, *Java Concurrency in
Practice* (Brian Goetz) for threads, and *The Pragmatic Programmer* (Hunt &
Thomas) for professional habits.
