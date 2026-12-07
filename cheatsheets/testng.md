---
title: "TestNG Cheat Sheet"
description: "A beginner-to-advanced reference for TestNG — annotations, testng.xml, groups and dependencies, soft assertions, data providers, parallel execution, and listeners."
level: intermediate
tags: [testng, sdet, cheat-sheet]
hide_table_of_contents: true
image: /img/social/testng.png
---

# TestNG cheatsheet

Learn TestNG step by step, from your first annotated test to parallel suites.
Each section has three parts:

- **In short** — the idea in one sentence.
- **Example** — code with a comment on what each line does.
- **Try it** — a tiny exercise to check you understood.

Want the longer story behind a topic? The [complete guide](/docs/sdet-skills/testng/testng-guide)
walks through it in more depth, including listeners, reporting, and interview Q&A.

<a class="topic-crosslink" href="/docs/sdet-skills/testng/testng-guide">📖 Full guide: TestNG →</a>

<LevelBadge level="intermediate" />

:::tip How to use this page
The examples use Java. Go through **Part 1** in order. Move to **Part 2** once
you can run a test with setup and teardown, and to **Part 3** when you are
running suites in parallel or adding listeners. Type the examples yourself
instead of copying them.

:::

## Contents {#contents}

**[Part 1 — Beginner](#part-1)**:
[What TestNG is](#what-is-testng) ·
[Core annotations](#annotations) ·
[`testng.xml` suite config](#testng-xml)

**[Part 2 — Core](#part-2)**:
[Data-driven testing](#data-driven) ·
[Groups & dependencies](#groups) ·
[Soft vs hard assertions](#soft-assertions) ·
[Common mistakes](#gotchas)

**[Part 3 — Advanced](#part-3)**:
[Parallel execution](#parallel) ·
[Listeners & reporting](#listeners) ·
[TestNG vs JUnit 5](#testng-vs-junit)

## Part 1 — Beginner {#part-1}

<div class="cheat-sheet cheat-sheet--sdet cheat-sheet--stack">

<div class="cheat-card">

#### 1. What TestNG is {#what-is-testng}

**In short:** TestNG is a Java test framework that uses annotations to mark
tests and their setup and teardown.

You mark methods with annotations such as `@Test`. You group tests into suites
with a `testng.xml` file. TestNG also supports data providers, groups,
dependencies, and parallel runs.

**Try it:** name the annotation that marks a test method. (Answer: `@Test`.)

</div>

<div class="cheat-card">

#### 2. Core annotations {#annotations}

**In short:** setup and teardown annotations run at different levels.

```java
@BeforeSuite  void suiteSetup() { ... }   // once, before the whole suite
@BeforeClass  void classSetup() { ... }   // once per class, before its tests
@BeforeMethod void testSetup() { ... }    // before every test method
@Test(priority = 1)                       // a test; lower priority numbers run first
void login() { ... }
@AfterMethod void teardown() { ... }      // after every test method
```

**Try it:** add print statements to each method and watch the run order.

</div>

<div class="cheat-card">

#### 3. `testng.xml` suite config {#testng-xml}

**In short:** `testng.xml` lists which classes make up a suite.

```xml
<suite name="Regression">                        <!-- the whole suite -->
  <test name="Smoke">                            <!-- a named group of classes -->
    <classes>
      <class name="tests.LoginTest"/>            <!-- run this class -->
    </classes>
  </test>
</suite>
```

```bash
mvn test -DsuiteXmlFile=testng.xml    # run Maven tests using this suite file
```

**Try it:** create a `testng.xml` that runs one class and run it with Maven.

</div>

</div>

## Part 2 — Core {#part-2}

<div class="cheat-sheet cheat-sheet--sdet cheat-sheet--stack">

<div class="cheat-card">

#### 4. Data-driven testing {#data-driven}

**In short:** a `@DataProvider` feeds many rows of data into one test.

```java
@DataProvider(name = "logins")                                    // names the data source
public Object[][] logins() {
  return new Object[][] { {"admin", "right"}, {"admin", "wrong"} };   // each inner array is one run
}
@Test(dataProvider = "logins")                                    // run this test once per row
void login(String user, String pass) { ... }                      // arguments come from the row
```

**Try it:** add a third row and confirm the test runs three times.

</div>

<div class="cheat-card">

#### 5. Groups & dependencies {#groups}

**In short:** groups pick tests to run together, and dependencies set order.

```java
@Test(groups = "smoke")                  // put this test in the "smoke" group
void quickCheck() { ... }
@Test(dependsOnMethods = "login")        // run only after login passes
void checkout() { ... }
```

**Try it:** make a test depend on another, then make the first one fail.

</div>

<div class="cheat-card">

#### 6. Soft vs hard assertions {#soft-assertions}

**In short:** a soft assertion keeps going after a failure and reports all of
them at the end.

```java
SoftAssert soft = new SoftAssert();            // collects failures instead of stopping
soft.assertEquals(actual1, expected1);         // check one value
soft.assertEquals(actual2, expected2);         // check another value
soft.assertAll();   // reports all failures together, not just the first
```

**Try it:** make both checks fail and see that both are reported.

</div>

<div class="cheat-card">

#### 7. Common mistakes {#gotchas}

**In short:** a few mistakes show up often.

| Mistake | Why it hurts | Fix |
|---|---|---|
| Forgetting `soft.assertAll()` | Failures are collected but never reported | Always call it at the end |
| Expecting JUnit-style config-based parallelism | TestNG sets parallelism in `testng.xml` | Use `parallel` and `thread-count` on the suite |

</div>

</div>

## Part 3 — Advanced {#part-3}

<div class="cheat-sheet cheat-sheet--sdet cheat-sheet--stack">

<div class="cheat-card">

#### 8. Parallel execution {#parallel}

**In short:** set `parallel` and `thread-count` on the suite to run tests at the
same time.

```xml
<suite parallel="methods" thread-count="4">    <!-- run test methods on 4 threads -->
```

`parallel` can be `methods`, `classes`, `tests`, or `instances` — far more
granular than JUnit 5's config-based parallelism.

**Try it:** switch `parallel` from `methods` to `classes` and compare the run.

</div>

<div class="cheat-card">

#### 9. Listeners & reporting {#listeners}

**In short:** a listener runs your code on test events, such as a failure.

```java
public class RetryListener implements ITestListener {              // listens to test events
  public void onTestFailure(ITestResult r) { captureScreenshot(); }  // on failure, take a screenshot
}
```

```xml
<listeners><listener class-name="RetryListener"/></listeners>   <!-- register the listener in testng.xml -->
```

**Try it:** register a listener that prints the name of each failed test.

</div>

<div class="cheat-card">

#### 10. TestNG vs JUnit 5 {#testng-vs-junit}

**In short:** TestNG has native data providers, granular parallelism, and
dependencies.

| | TestNG | JUnit 5 |
|---|---|---|
| Data-driven | `@DataProvider` | `@ParameterizedTest` |
| Parallel | native, granular | config-based |
| Dependencies | `dependsOnMethods` | not built-in |

**Try it:** name the JUnit 5 equivalent of `@DataProvider`.

</div>

</div>
