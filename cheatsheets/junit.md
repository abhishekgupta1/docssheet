---
title: "JUnit Cheat Sheet"
description: "A beginner-to-advanced reference for JUnit 5 — annotations, assertions, parameterized tests, nested tests, tags, the extension model, and parallel execution."
level: beginner
tags: [junit, sdet, cheat-sheet]
hide_table_of_contents: true
image: /img/social/junit.png
---

# JUnit cheatsheet

Learn JUnit 5 step by step, from your first test to extensions and parallel
runs. Each section has three parts:

- **In short** — the idea in one sentence.
- **Example** — code with a comment on what each line does.
- **Try it** — a tiny exercise to check you understood.

Want the longer story behind a topic? The [complete guide](/docs/sdet-skills/junit/junit-guide)
walks through it in more depth, including the extension model and interview Q&A.

<a class="topic-crosslink" href="/docs/sdet-skills/junit/junit-guide">📖 Full guide: JUnit →</a>

<LevelBadge level="beginner" />

:::tip How to use this page
The examples use Java and JUnit 5. Go through **Part 1** in order. Move to
**Part 2** once you can write and run a test, and to **Part 3** when you are
organising or speeding up a larger suite. Type the examples yourself instead
of copying them.

:::

## Contents {#contents}

**[Part 1 — Beginner](#part-1)**:
[What JUnit is](#what-is-junit) ·
[Core annotations](#annotations) ·
[Assertions & assumptions](#assertions)

**[Part 2 — Core](#part-2)**:
[Parameterized tests](#parameterized) ·
[Nested tests](#nested) ·
[Tagging & filtering](#tags) ·
[Common mistakes](#gotchas)

**[Part 3 — Advanced](#part-3)**:
[Extension model](#extensions) ·
[Parallel execution](#parallel) ·
[JUnit 5 vs TestNG](#vs-testng)

## Part 1 — Beginner {#part-1}

<div class="cheat-sheet cheat-sheet--sdet cheat-sheet--stack">

<div class="cheat-card">

#### 1. What JUnit is {#what-is-junit}

**In short:** JUnit is the testing framework for Java. You mark methods with
annotations, and JUnit finds and runs them.

This sheet covers JUnit 5. The tests you write are plain Java methods, and
assertions check that the result is what you expect.

**Try it:** say what an annotation like `@Test` tells JUnit. (Answer: this
method is a test to run.)

</div>

<div class="cheat-card">

#### 2. Core annotations {#annotations}

**In short:** a few annotations mark tests and the setup and cleanup around them.

```java
@Test                                          // marks a test method
void addsNumbers() { assertEquals(4, 2 + 2); } // passes when the values match
@BeforeEach void setup() { ... }               // runs before every test
@AfterEach  void teardown() { ... }            // runs after every test
@BeforeAll static void once() { ... }          // runs once before all tests (must be static)
@Disabled("flaky, see JIRA-123")               // skips the test and records why
```

**Try it:** write one test and print a line in `@BeforeEach` to see it run
before the test.

</div>

<div class="cheat-card">

#### 3. Assertions & assumptions {#assertions}

**In short:** assertions fail a test when something is wrong. Assumptions skip
a test when the conditions aren't right.

```java
assertEquals(expected, actual);                                    // the two values must be equal
assertThrows(IllegalArgumentException.class, () -> parse(""));     // the code must throw this exception
assertAll(                                                         // runs every check, reports all failures
  () -> assertTrue(user.isActive()),
  () -> assertEquals("Bob", user.getName())
);
assumeTrue(isCI());   // skip test if false, doesn't fail
```

**Try it:** write a test that expects an exception from bad input.

</div>

</div>

## Part 2 — Core {#part-2}

<div class="cheat-sheet cheat-sheet--sdet cheat-sheet--stack">

<div class="cheat-card">

#### 4. Parameterized tests {#parameterized}

**In short:** a parameterized test runs one method many times with different
inputs.

```java
@ParameterizedTest                                  // run once per input below
@ValueSource(strings = {"", " ", "\t"})             // one argument per run
void blankStrings(String input) {
    assertTrue(input.isBlank());                    // every input must be blank
}
@ParameterizedTest
@CsvSource({"1,1,2", "2,3,5"})                      // each string is one run, split on commas
void add(int a, int b, int sum) {
    assertEquals(sum, a + b);                       // check the sum column
}
```

**Try it:** add a third row, `"10,5,15"`, to the `@CsvSource`.

</div>

<div class="cheat-card">

#### 5. Nested tests {#nested}

**In short:** `@Nested` groups related scenarios inside one test class.

```java
class UserTest {
  @Nested class WhenActive {                  // one group of scenarios
    @Test void canLogin() { ... }
  }
  @Nested class WhenSuspended {               // another group
    @Test void cannotLogin() { ... }
  }
}
```

Groups related scenarios, readable failure output by context.

**Try it:** group two tests of your own under one `@Nested` class.

</div>

<div class="cheat-card">

#### 6. Tagging & filtering {#tags}

**In short:** tags label tests so you can run only some of them.

```java
@Tag("smoke")          // label this class as smoke tests
class LoginTest { ... }
```

```bash
# run only the tests tagged "smoke"
mvn test -Dgroups="smoke"
```

**Try it:** tag one class `smoke` and run only that tag.

</div>

<div class="cheat-card">

#### 7. Common mistakes {#gotchas}

**In short:** a few habits make JUnit tests harder to trust.

| Mistake | Fix |
|---|---|
| Leaving a test `@Disabled` with no reason | Put the reason in the annotation, like `@Disabled("flaky, see JIRA-123")` |
| Using `assumeTrue` when the test should fail | Assumptions skip, they don't fail. Use an assertion if a wrong state is a failure |
| Declaring `@BeforeAll` without `static` | `@BeforeAll` methods are `static` in the example above |

**Try it:** find a disabled test in your project and add a reason.

</div>

</div>

## Part 3 — Advanced {#part-3}

<div class="cheat-sheet cheat-sheet--sdet cheat-sheet--stack">

<div class="cheat-card">

#### 8. Extension model {#extensions}

**In short:** extensions add behaviour to tests, such as Mockito support.

```java
@ExtendWith(MockitoExtension.class)   // register the Mockito extension for this class
class ServiceTest {
    @Mock Repository repo;            // the extension creates this mock for you
}
```

It replaces JUnit 4 `@RunWith`. Extensions are composable, so you can use
multiple extensions per class.

**Try it:** say why you can't combine two `@RunWith` runners but can combine
two extensions. (Answer: extensions are composable.)

</div>

<div class="cheat-card">

#### 9. Parallel execution {#parallel}

**In short:** two properties let JUnit run tests at the same time.

```properties
# junit-platform.properties
# turn parallel execution on
junit.jupiter.execution.parallel.enabled=true
# run tests concurrently by default
junit.jupiter.execution.parallel.mode.default=concurrent
```

**Try it:** add these two properties to your `junit-platform.properties` and compare run times.

</div>

<div class="cheat-card">

#### 10. JUnit 5 vs TestNG {#vs-testng}

**In short:** the two frameworks cover the same ground with different names.

| | JUnit 5 | TestNG |
|---|---|---|
| Parameterized | `@ParameterizedTest` | `@DataProvider` |
| Grouping | `@Tag` | `@Groups` |
| Parallel | config-based | native, more granular |

For more, see the [complete guide](/docs/sdet-skills/junit/junit-guide).

**Try it:** name the TestNG equivalent of `@Tag`.

</div>

</div>
