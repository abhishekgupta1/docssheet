---
title: "Rest Assured Cheat Sheet"
description: "A beginner-to-advanced reference for Rest Assured — the given/when/then DSL, request specs, JSON path assertions, authentication, POJO serialization, schema validation, and logging."
level: intermediate
tags: [rest-assured, sdet, api-testing, cheat-sheet]
hide_table_of_contents: true
image: /img/social/rest-assured.png
---

# Rest Assured cheatsheet

Learn Rest Assured step by step, from your first request to contract checks.
Each section has three parts:

- **In short** — the idea in one sentence.
- **Example** — Java code with a comment on what each line does.
- **Try it** — a tiny exercise to check you understood.

Want the longer story behind a topic? The [complete guide](/docs/sdet-skills/rest-assured/rest-assured-guide)
walks through it in more depth, including POJO serialization and advanced filters.

<a class="topic-crosslink" href="/docs/sdet-skills/rest-assured/rest-assured-guide">📖 Full guide: Rest Assured →</a>

<LevelBadge level="intermediate" />

:::tip How to use this page
The examples use Java. Go through **Part 1** in order. Move to **Part 2** once
you can send a request and check the status code, and to **Part 3** when you
are sharing setup across tests or checking response structure. Type the
examples yourself instead of copying them.

:::

## Contents {#contents}

**[Part 1 — Beginner](#part-1)**:
[What Rest Assured is](#what-is-rest-assured) ·
[given/when/then DSL](#dsl) ·
[JSON path & Hamcrest](#json-path)

**[Part 2 — Core](#part-2)**:
[Request specifications](#specs) ·
[Authentication](#auth) ·
[Logging & debugging](#logging) ·
[Common mistakes](#gotchas)

**[Part 3 — Advanced](#part-3)**:
[Serialization with POJOs](#pojos) ·
[JSON Schema validation](#schema) ·
[Rest Assured vs Postman](#rest-assured-vs-postman)

## Part 1 — Beginner {#part-1}

<div class="cheat-sheet cheat-sheet--sdet cheat-sheet--stack">

<div class="cheat-card">

#### 1. What Rest Assured is {#what-is-rest-assured}

**In short:** Rest Assured lets you write API tests as Java code, so they live
inside your Java test suite and run in CI.

Each test follows three steps: `given()` describes the request, `when()` sends
it, and `then()` checks the response.

**Try it:** name the three steps of a Rest Assured test. (Answer: given, when,
then.)

</div>

<div class="cheat-card">

#### 2. given/when/then DSL {#dsl}

**In short:** describe the request, send it, then assert on the response.

```java
given()                                              // start describing the request
  .baseUri("https://api.example.com")                // the server to call
  .header("Content-Type", "application/json")        // a request header
.when()                                              // now send the request
  .get("/users/1")                                   // GET /users/1
.then()                                              // now check the response
  .statusCode(200)                                   // expect HTTP 200
  .body("name", equalTo("Abhishek"));                // expect the JSON field name to equal this value
```

**Try it:** call a public API with `get` and assert the status code.

</div>

<div class="cheat-card">

#### 3. JSON path & Hamcrest {#json-path}

**In short:** use a JSON path to pick a value from the body and a Hamcrest
matcher to check it.

```java
.then()
  .body("data.size()", equalTo(3))            // the data array has 3 items
  .body("data[0].id", notNullValue())         // the first item has an id
  .body("data.name", hasItem("Widget"));      // some item in data is named "Widget"
```

**Try it:** assert that a list in a response contains a value you expect.

</div>

</div>

## Part 2 — Core {#part-2}

<div class="cheat-sheet cheat-sheet--sdet cheat-sheet--stack">

<div class="cheat-card">

#### 4. Request specifications {#specs}

**In short:** build the shared parts of a request once and reuse them.

```java
RequestSpecification spec = new RequestSpecBuilder()      // builder for shared request settings
  .setBaseUri("https://api.example.com")                  // same server for every test
  .addHeader("Authorization", "Bearer " + token)          // same auth header for every test
  .build();                                               // create the spec
given().spec(spec).when().get("/orders").then().statusCode(200);   // apply the spec to a request
```

Reuse one spec across a whole test class — no repeated boilerplate.

**Try it:** move the base URI and a header from two tests into one spec.

</div>

<div class="cheat-card">

#### 5. Authentication {#auth}

**In short:** call `auth()` on the request to send credentials.

```java
given().auth().oauth2(token)...                           // OAuth 2 bearer token
given().auth().basic("user", "pass")...                   // basic auth
given().auth().preemptive().basic("user", "pass")...      // basic auth sent up front, without waiting for a challenge
```

**Try it:** call an endpoint that needs basic auth and check you get 200.

</div>

<div class="cheat-card">

#### 6. Logging & debugging {#logging}

**In short:** log the request or response when a test fails and you don't know
why.

```java
given().log().all()          // log request
  .when().get("/users")      // send the request
  .then().log().ifError();   // log response only on failure
```

**Try it:** log the full request of one test and read what was sent.

</div>

<div class="cheat-card">

#### 7. Common mistakes {#gotchas}

**In short:** a few habits make suites harder to keep.

| Mistake | Why it hurts | Fix |
|---|---|---|
| Repeating base URI and headers in every test | Boilerplate changes in many places | Use one `RequestSpecification` |
| Asserting only values | A missing or renamed field can slip through | Add JSON Schema validation |

</div>

</div>

## Part 3 — Advanced {#part-3}

<div class="cheat-sheet cheat-sheet--sdet cheat-sheet--stack">

<div class="cheat-card">

#### 8. Serialization with POJOs {#pojos}

**In short:** send and read Java objects instead of raw JSON strings.

```java
User user = new User("Abhishek", 30);                    // a plain Java object
given().contentType(ContentType.JSON).body(user)         // send it as JSON
  .when().post("/users")                                 // POST /users
  .then().statusCode(201)                                // expect 201 Created
  .extract().as(User.class);                             // turn the response body back into a User
```

**Try it:** post a `User` object and read the response back as a `User`.

</div>

<div class="cheat-card">

#### 9. JSON Schema validation {#schema}

**In short:** check the shape of the response against a schema file.

```java
.then().body(matchesJsonSchemaInClasspath("user-schema.json"));   // validate against user-schema.json on the classpath
```

Catches structural contract breaks (missing/renamed fields), not just value assertions.

**Try it:** write a schema for one response, then rename a field in the schema
and watch the test fail.

</div>

<div class="cheat-card">

#### 10. Rest Assured vs Postman {#rest-assured-vs-postman}

**In short:** Rest Assured fits into a Java suite. Postman is a standalone GUI.

| | Rest Assured | Postman |
|---|---|---|
| Fits into | Java test suite, CI | standalone GUI tool |
| Diffs/review | clean, code-based | noisy JSON export |

**Try it:** pick one API check and say which tool you would write it in, and
why.

</div>

</div>
