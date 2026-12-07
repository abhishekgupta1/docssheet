---
title: "Postman Cheat Sheet"
description: "A beginner-to-advanced reference for Postman — variables, pm.* test scripts, pre-request scripts, chaining requests, the Collection Runner, Newman CI runs, and mock servers."
level: beginner
tags: [postman, sdet, api-testing, cheat-sheet]
hide_table_of_contents: true
image: /img/social/postman.png
---

# Postman cheatsheet

Learn Postman step by step, from your first request to running collections in
CI. Each section has three parts:

- **In short** — the idea in one sentence.
- **Example** — code or steps with a comment on what each line does.
- **Try it** — a tiny exercise to check you understood.

Want the longer story behind a topic? The [complete guide](/docs/sdet-skills/postman/postman-guide)
walks through it in more depth, including workspace organization and interview Q&A.

<a class="topic-crosslink" href="/docs/sdet-skills/postman/postman-guide">📖 Full guide: Postman →</a>

<LevelBadge level="beginner" />

:::tip How to use this page
Go through **Part 1** in order. Move to **Part 2** once you can send a request
and write a test in the Tests tab, and to **Part 3** when you want to run
collections in CI or mock an API. Type the examples yourself instead of
copying them.

:::

## Contents {#contents}

**[Part 1 — Beginner](#part-1)**:
[What Postman is](#what-is-postman) ·
[Environments & variables](#variables) ·
[`pm.*` test scripts](#pm-tests)

**[Part 2 — Core](#part-2)**:
[Pre-request scripts](#pre-request) ·
[Chaining requests](#chaining) ·
[Collection Runner (data-driven)](#runner) ·
[Common mistakes](#gotchas)

**[Part 3 — Advanced](#part-3)**:
[Newman — CI execution](#newman) ·
[Mock servers](#mock-servers) ·
[Postman vs Rest Assured](#postman-vs-rest-assured)

## Part 1 — Beginner {#part-1}

<div class="cheat-sheet cheat-sheet--sdet cheat-sheet--stack">

<div class="cheat-card">

#### 1. What Postman is {#what-is-postman}

**In short:** Postman is a tool for sending API requests and checking the
responses, using a GUI plus JavaScript scripts.

You group requests into **collections**. Scripts in a request can check the
response (tests) or prepare the request (pre-request scripts). The same
collection can later run in CI with Newman.

**Try it:** name the two places you write JavaScript in a request. (Answer: the
pre-request script and the Tests tab.)

</div>

<div class="cheat-card">

#### 2. Environments & variables {#variables}

**In short:** variables let one request work against many environments, such as
dev and staging.

```text
{{baseUrl}}/users/{{userId}}
```

`{{baseUrl}}` and `{{userId}}` are replaced with the current variable values
when the request is sent. If the same name exists in several scopes, the
highest wins: Local → Environment → Collection → Global.

**Try it:** create an environment with `baseUrl`, then use `{{baseUrl}}` in a
request URL.

</div>

<div class="cheat-card">

#### 3. `pm.*` test scripts {#pm-tests}

**In short:** write `pm.test` blocks to check the response automatically.

```js
pm.test("status is 200", () => {                    // names the check in the results
  pm.response.to.have.status(200);                  // fails if the status is not 200
});
pm.test("has user id", () => {
  const json = pm.response.json();                  // parses the response body as JSON
  pm.expect(json.id).to.be.a('number');             // fails if id is not a number
});
```

**Try it:** add a test that checks one field of a response body.

</div>

</div>

## Part 2 — Core {#part-2}

<div class="cheat-sheet cheat-sheet--sdet cheat-sheet--stack">

<div class="cheat-card">

#### 4. Pre-request scripts {#pre-request}

**In short:** a pre-request script runs before the request is sent, so you can
set variables or add headers.

```js
pm.environment.set("timestamp", Date.now());                  // store the current time in a variable
pm.request.headers.add({                                      // add a header to this request
  key: "X-Signature",                                         // header name
  value: computeHmac(pm.environment.get("secret"))            // header value built from a secret variable
});
```

**Try it:** set a `timestamp` variable in a pre-request script and send it in a
header as `{{timestamp}}`.

</div>

<div class="cheat-card">

#### 5. Chaining requests {#chaining}

**In short:** save a value from one response and use it in the next request.

```js
// in a "Login" request's Tests tab
pm.environment.set("authToken", pm.response.json().token);   // save the token from the response
// next request uses {{authToken}} in its Authorization header
```

**Try it:** save an id from one response and use it in the URL of a second
request.

</div>

<div class="cheat-card">

#### 6. Collection Runner (data-driven) {#runner}

**In short:** the Runner runs a whole collection once per row of a data file.

```text
Runner → select collection → select CSV/JSON data file
→ each row runs the whole collection once, {{variables}} pulled from row
```

**Try it:** make a CSV with two rows and run a collection that uses one column
as a `{{variable}}`.

</div>

<div class="cheat-card">

#### 7. Common mistakes {#gotchas}

**In short:** most confusion comes from variable scope and from where
collections are stored.

| Mistake | Why it hurts | Fix |
|---|---|---|
| Expecting a Global variable to win over an Environment one | The highest scope wins: Local → Environment → Collection → Global | Check which scope holds the value |
| Reviewing exported collection JSON line by line | Exports give noisy diffs | Keep regression suites that need clean diffs in code (see Postman vs Rest Assured) |

</div>

</div>

## Part 3 — Advanced {#part-3}

<div class="cheat-sheet cheat-sheet--sdet cheat-sheet--stack">

<div class="cheat-card">

#### 8. Newman — CI execution {#newman}

**In short:** Newman runs a collection from the command line, so CI can run it.

```bash
newman run collection.json -e env.json \
  --reporters cli,junit --reporter-junit-export results.xml
# run collection.json with the environment env.json
# print results in the terminal (cli) and also write JUnit XML to results.xml
```

**Try it:** export a collection and run it with `newman run`.

</div>

<div class="cheat-card">

#### 9. Mock servers {#mock-servers}

**In short:** a mock server returns saved example responses without calling the
real backend.

```text
New → Mock Server → pick collection
→ returns saved example responses without hitting the real backend
```

Useful for frontend teams to develop against before the API exists.

**Try it:** save an example on a request, then create a mock server from the
collection.

</div>

<div class="cheat-card">

#### 10. Postman vs Rest Assured {#postman-vs-rest-assured}

**In short:** Postman suits quick checks. Rest Assured suits CI regression
suites.

| | Postman | Rest Assured |
|---|---|---|
| Authoring | GUI + JS | Java code |
| Version control | export JSON (noisy diffs) | native, clean diffs |
| Best for | exploratory, quick checks | CI-integrated regression suites |

**Try it:** decide which one you would use for a quick exploratory check, and
which for a regression suite.

</div>

</div>
