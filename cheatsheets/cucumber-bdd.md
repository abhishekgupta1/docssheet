---
title: "Cucumber & BDD Cheat Sheet"
description: "A beginner-to-advanced reference for Cucumber and BDD — Gherkin syntax, step definitions, data tables, scenario outlines, hooks, tags, and anti-patterns."
level: beginner
tags: [cucumber, bdd, sdet, cheat-sheet]
hide_table_of_contents: true
image: /img/social/cucumber-bdd.png
---

# Cucumber & BDD cheatsheet

Learn Cucumber and BDD step by step, from your first Gherkin scenario to
tagging and filtering runs. Each section has three parts:

- **In short** — the idea in one sentence.
- **Example** — code with a comment on what each line does.
- **Try it** — a tiny exercise to check you understood.

Want the longer story behind a topic? The [complete guide](/docs/sdet-skills/cucumber-bdd/cucumber-bdd-guide)
walks through it in more depth, including anti-patterns and interview Q&A.

<a class="topic-crosslink" href="/docs/sdet-skills/cucumber-bdd/cucumber-bdd-guide">📖 Full guide: Cucumber & BDD →</a>

<LevelBadge level="beginner" />

:::tip How to use this page
The step definitions use Java. Go through **Part 1** in order. Move to
**Part 2** once you can write a scenario and bind its steps, and to **Part 3**
when you want to organise and filter a growing suite. Type the examples
yourself instead of copying them.

:::

## Contents {#contents}

**[Part 1 — Beginner](#part-1)**:
[What BDD and Cucumber are](#what-is-bdd) ·
[Gherkin syntax](#gherkin) ·
[Step definitions](#step-definitions)

**[Part 2 — Core](#part-2)**:
[Data tables](#data-tables) ·
[Scenario Outline](#scenario-outline) ·
[Hooks](#hooks) ·
[Common mistakes](#gotchas)

**[Part 3 — Advanced](#part-3)**:
[Tags](#tags)

## Part 1 — Beginner {#part-1}

<div class="cheat-sheet cheat-sheet--sdet cheat-sheet--stack">

<div class="cheat-card">

#### 1. What BDD and Cucumber are {#what-is-bdd}

**In short:** BDD (Behavior-Driven Development) describes behaviour in plain
language, and Cucumber runs those descriptions as tests.

You write scenarios in a feature file using Given / When / Then. Each line is
matched to a step definition, which is code that does the work:

```text
Feature file (Gherkin)  →  Step definitions (code)  →  Your application
```

The value of BDD is business-readable specs that non-engineers can follow.

**Try it:** say in one sentence what the feature file and the step definitions
each contain.

</div>

<div class="cheat-card">

#### 2. Gherkin syntax {#gherkin}

**In short:** Gherkin is the plain-language format for feature files, built on
Given / When / Then.

```gherkin
# Feature: the behaviour being described
Feature: Login
  # Scenario: one example of that behaviour
  Scenario: Valid credentials
    # Given = the starting state, When/And = the actions, Then = the expected result
    Given I am on the login page
    When I enter valid credentials
    And I click "Sign in"
    Then I should see the dashboard
```

Gherkin comments must sit on their own line, starting with `#`.

**Try it:** write a scenario for a logout button with one Given, one When, and
one Then.

</div>

<div class="cheat-card">

#### 3. Step definitions {#step-definitions}

**In short:** a step definition is a method that runs when a step's text
matches.

```java
@Given("I am on the login page")             // matches the Given step text
public void onLoginPage() {
    driver.get("/login");                    // open the login page
}
@When("I enter valid credentials")           // matches the When step text
public void enterValidCreds() {
    loginPage.login("abhishek", "secret123"); // fill in and submit the form
}
```

**Try it:** write the step definition for `Then I should see the dashboard`.

</div>

</div>

## Part 2 — Core {#part-2}

<div class="cheat-sheet cheat-sheet--sdet cheat-sheet--stack">

<div class="cheat-card">

#### 4. Data tables {#data-tables}

**In short:** a data table passes a grid of values into a single step.

```gherkin
Scenario: Create multiple users
  # the step ends with a colon, then the table follows
  Given the following users exist:
    | name  | role  |
    | Alice | admin |
    | Bob   | user  |
```

```java
@Given("the following users exist:")
public void createUsers(DataTable table) {
    List<Map<String,String>> rows = table.asMaps();   // one map per row, keyed by the header
}
```

**Try it:** add a third user to the table and print every row.

</div>

<div class="cheat-card">

#### 5. Scenario Outline {#scenario-outline}

**In short:** a Scenario Outline runs one scenario once for every row of an
Examples table.

```gherkin
Scenario Outline: Login attempts
  # each <placeholder> is filled from the Examples table
  When I login as "<user>" with "<pass>"
  Then I see "<result>"
  Examples:
    | user  | pass   | result  |
    | admin | right  | success |
    | admin | wrong  | error   |
```

**Try it:** add a row for an unknown user and the result you expect.

</div>

<div class="cheat-card">

#### 6. Hooks {#hooks}

**In short:** hooks run code before and after every scenario.

```java
@Before
public void setup() { driver = new ChromeDriver(); }      // runs before each scenario
@After
public void teardown(Scenario s) {                        // runs after each scenario
    if (s.isFailed()) captureScreenshot();                // keep evidence of a failure
    driver.quit();                                        // always close the browser
}
```

`@Before("@tag")` / `@After("@tag")` scope hooks to tagged scenarios only.

**Try it:** make the `@After` hook print the scenario name when it fails.

</div>

<div class="cheat-card">

#### 7. Common mistakes {#gotchas}

**In short:** these anti-patterns make feature files hard to read and reuse.

| Mistake | Why it hurts |
|---|---|
| Imperative steps ("click button at x,y") instead of declarative ("I log in") | Couples feature files to UI details |
| One giant step definition class | Steps are not composable or reusable |
| Using Gherkin for pure technical/unit tests | BDD's value is business-readable specs, not a syntax tax on every test |

**Try it:** rewrite a step like "click button at x,y" as a declarative step.

</div>

</div>

## Part 3 — Advanced {#part-3}

<div class="cheat-sheet cheat-sheet--sdet cheat-sheet--stack">

<div class="cheat-card">

#### 8. Tags {#tags}

**In short:** tags label scenarios so you can choose which ones to run.

```gherkin
@smoke @regression
Scenario: Critical path
```

```bash
# run only scenarios tagged @smoke, skipping any tagged @wip
mvn test -Dcucumber.filter.tags="@smoke and not @wip"
```

**Try it:** tag two scenarios `@smoke` and run only those.

</div>

</div>
