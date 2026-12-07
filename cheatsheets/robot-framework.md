---
title: "Robot Framework Cheat Sheet"
description: "A beginner-to-advanced reference for Robot Framework — suite structure, built-in libraries, custom keywords, data-driven tests, tags, reporting, and when to choose it."
level: beginner
tags: [robot-framework, sdet, cheat-sheet]
hide_table_of_contents: true
image: /img/social/robot-framework.png
---

# Robot Framework cheatsheet

Learn Robot Framework step by step, from your first test case to tagged,
data-driven suites. Each section has three parts:

- **In short** — the idea in one sentence.
- **Example** — code with a comment on what each line does.
- **Try it** — a tiny exercise to check you understood.

Want the longer story behind a topic? The [complete guide](/docs/sdet-skills/robot-framework/robot-framework-guide)
walks through it in more depth, including reporting and framework comparisons.

<a class="topic-crosslink" href="/docs/sdet-skills/robot-framework/robot-framework-guide">📖 Full guide: Robot Framework →</a>

<LevelBadge level="beginner" />

:::tip How to use this page
Go through **Part 1** in order. Move to **Part 2** once you can write and run
one test case, and to **Part 3** when you are organising a larger suite or
choosing a framework. Type the examples yourself instead of copying them. In
Robot files, separate keywords and arguments with at least two spaces.

:::

## Contents {#contents}

**[Part 1 — Beginner](#part-1)**:
[What Robot Framework is](#what-is-robot) ·
[Suite file structure](#suite-structure) ·
[Built-in libraries](#libraries)

**[Part 2 — Core](#part-2)**:
[Custom keywords](#keywords) ·
[Data-driven testing](#data-driven) ·
[Common mistakes](#gotchas)

**[Part 3 — Advanced](#part-3)**:
[Tags](#tags) ·
[Reporting](#reporting) ·
[When to choose Robot Framework](#when-to-choose)

## Part 1 — Beginner {#part-1}

<div class="cheat-sheet cheat-sheet--sdet cheat-sheet--stack">

<div class="cheat-card">

#### 1. What Robot Framework is {#what-is-robot}

**In short:** Robot Framework is a keyword-driven test framework. Tests are
written as readable keywords instead of code.

A test case is a list of keywords such as `Click Button`. Libraries, such as
SeleniumLibrary, provide the keywords. You can also write your own.

**Try it:** name one library that provides keywords for web UI tests. (Answer:
SeleniumLibrary.)

</div>

<div class="cheat-card">

#### 2. Suite file structure {#suite-structure}

**In short:** a suite file has sections, each starting with `*** Name ***`.

```robot
*** Settings ***
Library    SeleniumLibrary
# Settings: import the library that provides the web keywords
*** Variables ***
${URL}    https://example.com
# Variables: define ${URL} once and reuse it
*** Test Cases ***
Valid Login
    Open Browser    ${URL}    chrome
    # open Chrome at the URL
    Input Text      id:username    abhishek
    # type into the field with id "username"
    Click Button    Sign in
    # click the button labelled "Sign in"
    Page Should Contain    Welcome
    # pass only if the page shows "Welcome"
```

**Try it:** write one test case that opens a page and checks some text on it.

</div>

<div class="cheat-card">

#### 3. Built-in libraries {#libraries}

**In short:** pick a library for the kind of testing you do.

| Library | Use |
|---|---|
| SeleniumLibrary | web UI |
| RequestsLibrary | API testing |
| Collections | list/dict helpers |
| OperatingSystem | files, env vars |

**Try it:** say which library you would import to test an API.

</div>

</div>

## Part 2 — Core {#part-2}

<div class="cheat-sheet cheat-sheet--sdet cheat-sheet--stack">

<div class="cheat-card">

#### 4. Custom keywords {#keywords}

**In short:** group steps into your own keyword, then reuse it in any test.

```robot
*** Keywords ***
Login As
    [Arguments]    ${user}    ${pass}
    # the keyword takes two arguments
    Input Text      id:username    ${user}
    # type the user name
    Input Text      id:password    ${pass}
    # type the password
    Click Button    Sign in
    # submit the form
```

Reusable, human-readable — the keyword-driven equivalent of a Page Object method.

**Try it:** turn three repeated steps from a test into one keyword.

</div>

<div class="cheat-card">

#### 5. Data-driven testing {#data-driven}

**In short:** a `[Template]` runs one keyword once per row of data.

```robot
*** Test Cases ***
Login Attempts
    [Template]    Try Login
    # run the keyword Try Login for every row below
    admin    right    success
    # row 1: user, password, expected result
    admin    wrong    error
    # row 2
```

**Try it:** add a third row with a different user.

</div>

<div class="cheat-card">

#### 6. Common mistakes {#gotchas}

**In short:** a few things to check when a suite is hard to read or maintain.

| Mistake | Why it hurts | Fix |
|---|---|---|
| Repeating the same steps in many tests | A UI change means many edits | Move them into a custom keyword |
| Heavy custom logic in Robot files | Code-first frameworks scale better there | Use Selenium/Playwright with Java/Python for that logic |

</div>

</div>

## Part 3 — Advanced {#part-3}

<div class="cheat-sheet cheat-sheet--sdet cheat-sheet--stack">

<div class="cheat-card">

#### 7. Tags {#tags}

**In short:** tag tests, then run only the tags you want.

```robot
*** Test Cases ***
Smoke Test
    [Tags]    smoke    critical
    # this test has two tags: smoke and critical
```

```bash
robot --include smoke tests/
# run only tests tagged "smoke" in the tests/ folder
```

**Try it:** tag two tests `smoke` and run only those.

</div>

<div class="cheat-card">

#### 8. Reporting {#reporting}

**In short:** Robot Framework writes its reports for you.

```bash
robot --outputdir results tests/
# run tests/ and write all output files into results/
```

Generates `log.html` (step-by-step trace) and `report.html` (pass/fail summary) automatically — no extra plugin needed.

**Try it:** run a suite with `--outputdir results` and open `report.html`.

</div>

<div class="cheat-card">

#### 9. When to choose Robot Framework {#when-to-choose}

**In short:** choose it when readability for non-programmers matters most.

- Team includes non-programmers who need to read/write test cases.
- Keyword-driven style matters more than raw language flexibility.
- Not ideal when tests need heavy custom logic — code-first frameworks (Selenium/Playwright + Java/Python) scale better there.

**Try it:** list who on your team would read the tests, and decide which bullet
fits your case.

</div>

</div>
