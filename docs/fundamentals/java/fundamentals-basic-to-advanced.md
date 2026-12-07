---
title: "Java Fundamentals: Basic to Advanced"
description: "Java's core ideas in plain words, level by level: from values and collections to classes, generics, streams, concurrency, testing, and a glossary."
sidebar_position: 3
level: beginner
tags: [java, fundamentals]
image: /img/social/java-guide.png
---

# Java Fundamentals

## From Basic to Advanced

This page explains the main ideas of Java in simple words.

Each topic has three parts:

- **Definition** – what the idea means.
- **Why it is useful** – when you will need it.
- **Example** – a small piece of code you can run.

Each level ends with a **Try it** exercise. Do it before moving on. Typing
code yourself is the fastest way to learn it.

:::tip How to use this page
The page goes step by step. Start at Level 1; each level uses ideas from the
levels before it. Want a shorter version first? Read the
[Java cheat sheet](/cheatsheets/java), then come back here for detail.

All examples target **Java 21 or newer** (the current long-term-support
releases). To run a single file, save it as `Main.java` and run
`java Main.java`. No separate compile step is needed.

:::

## Contents

- [Level 1: Basic building blocks](#level-1)
- [Level 2: Collections (groups of data)](#level-2)
- [Level 3: Making decisions and repeating work](#level-3)
- [Level 4: Methods](#level-4)
- [Level 5: Errors and exceptions](#level-5)
- [Level 6: Classes and objects](#level-6)
- [Level 7: Packages, build tools and dependencies](#level-7)
- [Level 8: Working with files and data](#level-8)
- [Level 9: Advanced ideas](#level-9)
- [Level 10: Testing, logging and speed](#level-10)
- [Word list (glossary)](#glossary)

---

## Level 1: Basic Building Blocks {#level-1}

### Program

**Definition:** A program is a list of instructions the computer follows. A
Java program is a **class** with a `main` method. Java starts running at
`main`.

**Why it is useful:** every Java application, from a tiny script to a large
service, starts the same way.

**Example:**

```java
public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, Java!");
    }
}
```

Run it with `java Main.java`. Java compiles the file in memory and then runs it.

### Variable

**Definition:** A variable is a named box that holds a value. In Java you
must say what *type* of value the box holds.

**Why it is useful:** names make code readable, and the declared type lets the
compiler catch mistakes before the program runs.

**Example:**

```java
int count = 3;
String name = "Asha";
var price = 9.99;     // 'var' lets the compiler work out the type (double)
final int MAX = 10;   // 'final' means it can never be reassigned
```

### Data Type

**Definition:** The type says what kind of value a variable holds. Java has two
groups:

- **Primitive types** hold a plain value: `int`, `long`, `double`, `boolean`,
  `char` (also `byte`, `short`, `float`).
- **Reference types** point to an object: `String`, `List`, and every class you
  write.

| Type | Holds | Example |
|---|---|---|
| `int` | whole number (about ±2 billion) | `42` |
| `long` | bigger whole number | `5_000_000_000L` |
| `double` | decimal number | `3.14` |
| `boolean` | true or false | `true` |
| `char` | one character | `'A'` |
| `String` | text | `"hello"` |

**Why it is useful:** picking the right type avoids overflow and rounding
bugs. For example, keep money in `long` cents, never in `double`.

### Numbers and Maths (Operators)

**Definition:** Operators do arithmetic: `+ - * / %`.

**Why it is useful:** two details surprise beginners. Dividing two `int`
values gives an `int`, and `%` gives the remainder.

**Example:**

```java
System.out.println(7 / 2);      // 3   (whole-number division)
System.out.println(7 / 2.0);    // 3.5
System.out.println(7 % 2);      // 1   (remainder)
System.out.println(Math.pow(2, 10));  // 1024.0
```

### Comparison and Logical Operators

**Definition:** Comparison operators (`== != < > <= >=`) give a `boolean`.
Logical operators combine booleans: `&&` (and), `||` (or), `!` (not).

**Why it is useful:** every decision in a program is built from these.

**Example:**

```java
int age = 20;
boolean adult = age >= 18 && age < 65;   // true
```

`&&` and `||` stop early: in `a && b`, if `a` is false, `b` is never checked.

### String (Text)

**Definition:** A `String` is text. Strings are **immutable**: methods never
change the original, they return a new string.

**Why it is useful:** almost every program reads, builds, or checks text.

**Example:**

```java
String s = "  Hello World  ";
System.out.println(s.trim());                 // "Hello World"
System.out.println(s.trim().toUpperCase());   // "HELLO WORLD"
System.out.println(s.contains("World"));      // true
System.out.println(String.join(",", "a", "b", "c"));  // a,b,c
```

:::warning Compare strings with `equals`
`==` checks whether two variables point at the *same object*. `equals` checks
whether the *text* is the same. Always use `a.equals(b)` for text.

:::

### Formatted Strings and Text Blocks

**Definition:** `String.format` and `formatted` fill values into a template.
A **text block** (`"""`) holds several lines of text.

**Example:**

```java
String line = "%s scored %d (%.1f%%)".formatted("Asha", 42, 87.5);
// Asha scored 42 (87.5%)

String json = """
    {"name": "Asha", "score": 42}
    """;
```

### Type Conversion (Casting)

**Definition:** Changing a value from one type to another.

**Example:**

```java
int n = Integer.parseInt("42");      // text -> int (throws if not a number)
String t = String.valueOf(42);       // int -> text
double d = 7;                        // widening: automatic and safe
int back = (int) 3.99;               // narrowing: you must cast; result is 3
```

### null and Optional

**Definition:** `null` means "no object here". Calling a method on `null`
throws `NullPointerException`. `Optional<T>` is a box that says clearly "a
value may be missing".

**Why it is useful:** `null` is the most common source of runtime errors in
Java. Use `Optional` as a *return type* when "not found" is a normal result.

**Example:**

```java
Optional<String> maybe = Optional.of("data");
System.out.println(maybe.orElse("none"));   // data
```

### Comment

```java
// one line
/* several
   lines */
/** Javadoc: describes the method below for tools and readers. */
```

### Try it: Level 1

Write a program that stores a temperature in Celsius in a `double`, converts it
to Fahrenheit (`c * 9 / 5 + 32`), and prints it with one decimal place.

---

## Level 2: Collections (Groups of Data) {#level-2}

### Array

**Definition:** A fixed-size, ordered group of values of one type.

```java
int[] scores = {90, 85, 70};
System.out.println(scores[0]);        // 90
System.out.println(scores.length);    // 3
```

Arrays cannot grow. Most code uses `List` instead.

### List

**Definition:** An ordered group that can grow. Duplicates are allowed. The
usual choice is `ArrayList`.

```java
List<String> names = new ArrayList<>();
names.add("Asha");
names.add("Ravi");
System.out.println(names.get(0));     // Asha
System.out.println(names.size());     // 2

List<Integer> fixed = List.of(1, 2, 3);   // unchangeable list
```

### Set

**Definition:** A group with **no duplicates**. `HashSet` is fast for "is this
in here?" checks but has no order.

```java
Set<String> tags = new HashSet<>(List.of("a", "b", "a"));
System.out.println(tags.size());           // 2
System.out.println(tags.contains("a"));    // true
```

### Map

**Definition:** Key-value pairs. You look up a value by its key.

```java
Map<String, Integer> ages = new HashMap<>();
ages.put("Asha", 30);
ages.put("Ravi", 25);
System.out.println(ages.get("Asha"));              // 30
System.out.println(ages.getOrDefault("Zed", 0));   // 0

// Count words: add 1 each time, start from 1 if the key is new
Map<String, Integer> counts = new HashMap<>();
for (String w : List.of("a", "b", "a")) {
    counts.merge(w, 1, Integer::sum);
}
// {a=2, b=1}
```

### Which Collection Should I Use?

| You need | Use |
|---|---|
| An ordered group you add to | `ArrayList` |
| No duplicates, fast lookup | `HashSet` |
| No duplicates, keep insertion order | `LinkedHashSet` |
| Always sorted | `TreeSet` / `TreeMap` |
| Look up by key | `HashMap` |
| First-in, first-out queue | `ArrayDeque` |
| Fixed values that never change | `List.of`, `Set.of`, `Map.of` |

### Sorting

```java
List<String> words = new ArrayList<>(List.of("pear", "fig", "apple"));
words.sort(Comparator.naturalOrder());                // apple, fig, pear
words.sort(Comparator.comparing(String::length)
                     .thenComparing(Comparator.naturalOrder()));  // fig, pear, apple
```

### Try it: Level 2

Count how many times each word appears in `"to be or not to be"` using a `Map`.

---

## Level 3: Making Decisions and Repeating Work {#level-3}

### Condition (if / else)

```java
int score = 82;
if (score >= 90) {
    System.out.println("A");
} else if (score >= 80) {
    System.out.println("B");
} else {
    System.out.println("C");
}
```

Always use braces `{ }`, even for one line. It prevents a classic bug when
someone adds a second line later.

### switch Expression

**Definition:** A tidy way to choose between many values. The modern form uses
`->` and returns a value. There is no accidental "fall-through".

```java
String day = "SAT";
String type = switch (day) {
    case "SAT", "SUN" -> "weekend";
    default -> "weekday";
};
```

### Pattern Matching

**Definition:** Test the type of an object and name it in one step.

```java
Object o = "hello";
if (o instanceof String s && s.length() > 3) {
    System.out.println(s.toUpperCase());
}

String describe = switch (o) {
    case Integer i -> "int " + i;
    case String s  -> "text " + s;
    default        -> "something else";
};
```

### Early Return (Guard Clause)

Handle the bad cases first and return. The rest of the method then reads
straight down without deep nesting.

```java
static String grade(Integer score) {
    if (score == null) return "none";
    if (score < 0 || score > 100) return "invalid";
    return score >= 50 ? "pass" : "fail";
}
```

### Loops

```java
for (int i = 0; i < 3; i++) {            // classic: counted loop
    System.out.println(i);
}
for (String n : List.of("a", "b")) {     // for-each: walk a collection
    System.out.println(n);
}
int k = 0;
while (k < 3) { k++; }                    // while: repeat until false
```

`break` leaves a loop; `continue` skips to the next round.

### Looping over a Map

```java
Map<String, Integer> m = Map.of("a", 1, "b", 2);
for (Map.Entry<String, Integer> e : m.entrySet()) {
    System.out.println(e.getKey() + "=" + e.getValue());
}
m.forEach((k, v) -> System.out.println(k + "=" + v));
```

### Try it: Level 3

Print the numbers 1 to 20. For multiples of 3 print `Fizz`, for multiples of 5
print `Buzz`, for both print `FizzBuzz`. Use a `switch` expression or `if`.

---

## Level 4: Methods {#level-4}

### Method

**Definition:** A named block of code you can call again and again. It has a
return type, a name, and parameters.

**Why it is useful:** avoids copy-paste and gives a name to an idea.

```java
static int add(int a, int b) {
    return a + b;
}
System.out.println(add(2, 3));   // 5
```

### Overloading

Several methods can share a name if their parameters differ.

```java
static int area(int side) { return side * side; }
static int area(int w, int h) { return w * h; }
```

### Varargs

```java
static int sum(int... nums) {
    int total = 0;
    for (int n : nums) total += n;
    return total;
}
sum(1, 2, 3);   // 6
```

### Pass by Value

Java always **copies** the argument. For objects the copy is the *reference*,
so a method can change the object's contents but cannot make the caller's
variable point to a different object.

```java
static void addItem(List<String> list) { list.add("x"); }   // caller sees this
static void reset(List<String> list)   { list = new ArrayList<>(); }  // caller does NOT
```

### Scope

A variable exists only inside the `{ }` block where it is declared.

### Lambda (Small Nameless Method)

**Definition:** A short function you can pass around. It is written
`(parameters) -> result`.

```java
Function<Integer, Integer> square = n -> n * n;
BiFunction<Integer, Integer, Integer> add = (a, b) -> a + b;
Predicate<String> empty = String::isEmpty;      // method reference
Supplier<String> hello = () -> "hi";
Consumer<String> printer = System.out::println;
```

A lambda can use outside variables only if they are **effectively final**
(never reassigned after being set).

### Functional Interface

An interface with exactly one abstract method. Lambdas fill it in. The common
ones live in `java.util.function`:

| Interface | Takes | Returns |
|---|---|---|
| `Function<T,R>` | `T` | `R` |
| `Predicate<T>` | `T` | `boolean` |
| `Supplier<T>` | nothing | `T` |
| `Consumer<T>` | `T` | nothing |
| `BiFunction<T,U,R>` | `T`, `U` | `R` |

### Try it: Level 4

Write `static <T> List<T> keep(List<T> items, Predicate<T> test)` that returns
only the items that pass the test. Use it to keep the even numbers.

---

## Level 5: Errors and Exceptions {#level-5}

### Exception

**Definition:** An object that signals "something went wrong". It stops the
normal flow until something **catches** it.

Java has two kinds:

- **Checked** exceptions (such as `IOException`) must be caught or declared
  with `throws`. The compiler forces you to think about them.
- **Unchecked** exceptions (subclasses of `RuntimeException`, such as
  `NullPointerException` or `IllegalArgumentException`) usually mean a bug.

### try / catch / finally

```java
try {
    int n = Integer.parseInt("abc");
} catch (NumberFormatException e) {
    System.out.println("Not a number: " + e.getMessage());
} finally {
    System.out.println("always runs");
}
```

### try-with-resources

**Definition:** Anything that must be closed (files, connections) goes in the
`try ( )` brackets and is closed for you, even on error.

```java
try (BufferedReader r = Files.newBufferedReader(Path.of("data.txt"))) {
    System.out.println(r.readLine());
} catch (IOException e) {
    throw new UncheckedIOException(e);
}
```

### throw and Custom Exceptions

```java
class OutOfStockException extends RuntimeException {
    OutOfStockException(String item) { super("Out of stock: " + item); }
}

static void order(String item, int stock) {
    if (stock <= 0) throw new OutOfStockException(item);
}
```

### Exception Chaining

Keep the original cause when you wrap an error:

```java
try {
    // ... read a file ...
} catch (IOException e) {
    throw new IllegalStateException("Could not load config", e);   // 'e' is the cause
}
```

:::warning Never swallow exceptions
An empty `catch` block hides bugs. Either handle the problem, log it, or
rethrow it.

:::

### Try it: Level 5

Write `parsePort(String text)` that returns an `int` from 1 to 65535 and throws
`IllegalArgumentException` with a clear message otherwise.

---

## Level 6: Classes and Objects {#level-6}

### Class and Object

**Definition:** A class is a blueprint. An object is one thing built from it.

```java
class Account {
    private final String owner;     // fields: the data
    private long balanceCents;

    Account(String owner, long openingCents) {   // constructor
        this.owner = owner;
        this.balanceCents = openingCents;
    }

    void deposit(long cents) {                   // method: the behaviour
        if (cents <= 0) throw new IllegalArgumentException("amount must be positive");
        balanceCents += cents;
    }

    long balance() { return balanceCents; }
}

Account a = new Account("Asha", 1_000);
a.deposit(500);
System.out.println(a.balance());   // 1500
```

### Encapsulation

Make fields `private` and give controlled access with methods. Then no other
code can put the object into an invalid state.

### Record

**Definition:** A short way to write a class that only carries data. Java
creates the constructor, getters, `equals`, `hashCode` and `toString`.

```java
record Point(int x, int y) {}

Point p = new Point(1, 2);
System.out.println(p.x());    // 1
System.out.println(p);        // Point[x=1, y=2]
```

### Inheritance and Interfaces

An **interface** says *what* something can do. A class that `implements` it
says *how*. Prefer interfaces, and prefer composition (holding another object)
over deep inheritance.

```java
interface Shape { double area(); }

record Circle(double r) implements Shape {
    public double area() { return Math.PI * r * r; }
}
record Square(double side) implements Shape {
    public double area() { return side * side; }
}
```

### Abstract Class, Enum and Sealed Types

```java
enum Status { ACTIVE, SUSPENDED, CLOSED }      // a fixed set of values

sealed interface Result permits Ok, Fail {}    // only these two are allowed
record Ok(String value) implements Result {}
record Fail(String error) implements Result {}

static String show(Result r) {
    return switch (r) {                         // compiler checks every case is covered
        case Ok ok     -> "ok: " + ok.value();
        case Fail fail -> "failed: " + fail.error();
    };
}
```

### equals, hashCode and toString

Two objects are "equal" only if you define it. If you override `equals`, you
**must** override `hashCode` too, or `HashMap` and `HashSet` will misbehave.
Records do both for you.

### static, this and Immutability

`static` members belong to the class, not to one object. An **immutable**
object cannot change after it is built (all fields `final`). Immutable objects
are safe to share between threads.

### Try it: Level 6

Add a `withdraw(long cents)` method to `Account` that refuses to take the
balance below zero by throwing an exception. Then turn the amount into a small
`record Money(long cents)`.

---

## Level 7: Packages, Build Tools and Dependencies {#level-7}

### Package and import

A **package** groups classes, like a folder: `package com.example.shop;`.
`import java.util.List;` lets you write `List` instead of the full name.

### Maven and Gradle

**Definition:** Build tools download libraries, compile, test and package your
code. Maven uses `pom.xml`; Gradle uses `build.gradle`.

```text
my-app/
├── pom.xml
└── src/
    ├── main/java/com/example/App.java
    └── test/java/com/example/AppTest.java
```

```bash
mvn test            # compile and run tests
mvn package         # build a .jar file
java -jar target/my-app.jar
```

### Dependency

A **dependency** is a library you reuse. You add its coordinates
(`groupId`, `artifactId`, `version`) to `pom.xml`, and Maven downloads it.

### JDK, JRE and JVM

- **JVM:** the program that runs Java bytecode on any computer.
- **JRE:** the JVM plus the standard libraries.
- **JDK:** the JRE plus tools to build code (`javac`, `jar`). Developers install
  the JDK.

### Try it: Level 7

Create a Maven project, add the JUnit 5 dependency, and run `mvn test` with one
passing test. The
[project setup](/docs/learning-path/java/milestones-and-mini-projects#setup)
shows each step.

---

## Level 8: Working with Files and Data {#level-8}

### Reading and Writing Files

```java
Path file = Path.of("notes.txt");
Files.writeString(file, "line one\nline two\n");
List<String> lines = Files.readAllLines(file);
String all = Files.readString(file);

try (Stream<String> s = Files.lines(file)) {      // big files: read lazily
    s.filter(l -> l.contains("two")).forEach(System.out::println);
}
```

Always close a `Files.lines` stream; try-with-resources does this.

### Dates and Times

```java
LocalDate today = LocalDate.now();
LocalDate next = today.plusDays(7);
Duration d = Duration.between(Instant.now(), Instant.now().plusSeconds(90));
System.out.println(d.toMinutes());    // 1
```

Use `java.time`. Avoid the old `Date` and `Calendar`.

### Regular Expressions

```java
Pattern p = Pattern.compile("(\\d{4})-(\\d{2})-(\\d{2})");
Matcher m = p.matcher("Released on 2025-03-14.");
if (m.find()) System.out.println(m.group(1));   // 2025
```

### JSON

Java has no built-in JSON parser. Use **Jackson**:

```java
ObjectMapper mapper = new ObjectMapper();
record User(String name, int age) {}
User u = mapper.readValue("{\"name\":\"Asha\",\"age\":30}", User.class);
String json = mapper.writeValueAsString(u);
```

### Try it: Level 8

Read a text file, count the lines containing `ERROR`, and print the result.

---

## Level 9: Advanced Ideas {#level-9}

### Generics

**Definition:** Write code once for many types. The `<T>` is a placeholder
filled in by the caller.

```java
static <T> T firstOrDefault(List<T> items, T fallback) {
    return items.isEmpty() ? fallback : items.get(0);
}

class Box<T> {
    private final T value;
    Box(T value) { this.value = value; }
    T get() { return value; }
}
```

### Streams

**Definition:** A pipeline that processes a collection step by step: filter,
transform, collect. A stream does not change the original collection.

```java
List<String> names = List.of("asha", "ravi", "anil", "zoya");

List<String> result = names.stream()
        .filter(n -> n.startsWith("a"))
        .map(String::toUpperCase)
        .sorted()
        .toList();                       // [ANIL, ASHA]

Map<Character, List<String>> byInitial = names.stream()
        .collect(Collectors.groupingBy(n -> n.charAt(0)));

int total = Stream.of(1, 2, 3).mapToInt(Integer::intValue).sum();   // 6
```

### Threads and Concurrency

**Definition:** Doing several things at once. Use an **executor** (a managed
pool of threads) instead of creating threads by hand.

```java
try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
    Future<Integer> f = pool.submit(() -> 6 * 7);
    System.out.println(f.get());         // 42
}                                         // pool closes here (Java 19+)
```

**CompletableFuture** chains asynchronous steps:

```java
CompletableFuture<String> cf = CompletableFuture
        .supplyAsync(() -> "data")
        .thenApply(String::toUpperCase);
System.out.println(cf.join());   // DATA
```

**Virtual threads** (Java 21) are very cheap threads. They suit code that
mostly waits for the network or disk:

```java
try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {
    for (int i = 0; i < 1_000; i++) {
        pool.submit(() -> Thread.sleep(100));
    }
}
```

:::warning Shared data needs care
If two threads change the same variable, results become unpredictable. Share
immutable objects, or use `AtomicInteger`, `ConcurrentHashMap`, or `synchronized`.

:::

### The Memory Model and Garbage Collection

Objects live on the **heap**. The **garbage collector** frees objects nothing
refers to any more, so you never free memory yourself. A memory *leak* in Java
means keeping references you no longer need, for example in a growing static
`Map`.

### Annotations and Reflection

**Annotations** such as `@Override`, `@Test` and `@Deprecated` add information
for the compiler and frameworks. **Reflection** lets code inspect classes at
run time; frameworks such as JUnit and Spring rely on it.

### Try it: Level 9

Given a list of words, use a stream to return the five longest distinct words in
alphabetical order.

---

## Level 10: Testing, Logging and Speed {#level-10}

### Unit Test with JUnit 5

```java
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class MathTest {
    @Test
    void addsTwoNumbers() {
        assertEquals(5, 2 + 3);
    }

    @Test
    void rejectsBadPort() {
        assertThrows(IllegalArgumentException.class, () -> Ports.parse("99999"));
    }
}
```

Run with `mvn test`. See the [JUnit guide](/docs/sdet-skills/junit/junit-guide)
for more.

### Logging

Use a logging library (SLF4J with Logback), not `System.out.println`, in real
applications.

```java
private static final Logger log = LoggerFactory.getLogger(OrderService.class);

log.info("Order {} placed for {}", orderId, user);
log.error("Payment failed for order {}", orderId, exception);
```

The `{}` placeholders avoid building the message when the level is off. Never
log passwords or tokens.

### Speed

- Measure first. Use a profiler such as JDK Flight Recorder.
- Pick the right collection (`HashSet.contains` is fast; `List.contains` is slow
  on big lists).
- Build large strings with `StringBuilder`, not `+` in a loop.
- Do not guess about speed; use JMH when you need exact numbers.

### Try it: Level 10

Write three JUnit tests for your `parsePort` method from Level 5: one valid
value, one too large, and one that is not a number.

---

## Word List (Glossary) {#glossary}

| Word | Meaning |
|---|---|
| **Bytecode** | The compiled form of Java code that the JVM runs. |
| **Checked exception** | An exception the compiler forces you to catch or declare. |
| **Class** | A blueprint for objects. |
| **Constructor** | Special method that creates an object. |
| **Dependency** | A library your project uses. |
| **Effectively final** | A variable never reassigned after it is set. |
| **Generics** | Writing code that works for many types, such as `List<String>`. |
| **Heap** | The memory area where objects live. |
| **Immutable** | Cannot be changed after it is created, like `String`. |
| **Interface** | A list of methods a class promises to provide. |
| **JAR** | A zip file holding compiled Java classes. |
| **JDK / JRE / JVM** | Development kit / runtime / virtual machine. |
| **Lambda** | A short nameless function, `x -> x * 2`. |
| **Maven / Gradle** | Build tools that compile, test and package code. |
| **Optional** | A box that may or may not hold a value. |
| **Record** | A short class that only carries data. |
| **Stream** | A pipeline for processing a collection. |
| **Thread** | One path of execution inside a program. |
| **Unchecked exception** | An exception the compiler does not force you to handle. |
| **Virtual thread** | A very lightweight thread added in Java 21. |

## Where to go next

- A fast lookup: [Java Quick Reference](/docs/fundamentals/java/java-quick-reference)
- Good habits: [Java Coding Best Practices](/docs/fundamentals/java/coding-best-practices)
- A step-by-step plan: [Java Learning Path](/docs/learning-path/java/implementation-roadmap)
- Your role: [Role Guides](/docs/role-guides/role-guides-overview)
