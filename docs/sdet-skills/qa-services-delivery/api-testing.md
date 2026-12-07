---
title: "API Testing as a Service"
description: "How to deliver API testing — HTTP essentials, what to test on every endpoint, functional, negative, contract, security (OWASP API Top 10), performance and documentation testing, with real examples against a practice API."
sidebar_position: 6
level: intermediate
tags: [qa, api-testing, rest, contract-testing, security, postman]
---

# API Testing as a Service

An **API** (Application Programming Interface) is how programs talk to each
other — the mobile app to the server, one service to another, your system to
a payment provider. API testing checks those conversations directly, without
a screen. It is faster and more stable than UI testing and finds bugs earlier.

:::tip How to use this page

Try every `curl` command yourself — they call
[Restful Booker](https://restful-booker.herokuapp.com), a free practice API
that has **deliberate bugs** in it. The outputs shown are real responses captured
while writing this page. For automated API tests in code, see the
[framework page](./automation-framework-implementation.md#api-clients).

:::

<LevelBadge level="intermediate" />

<KeyTakeaways title="After this page you can">

- Read and send HTTP requests and understand status codes, headers and bodies
- Apply a checklist of what to test on every endpoint
- Write negative, contract and basic security tests for an API
- Choose between Postman, code-based tools and contract-testing tools

</KeyTakeaways>

---

## Contents {#contents}

- [1. HTTP essentials](#http)
- [2. What to test on every endpoint](#endpoint-checklist)
- [3. Functional and negative testing](#functional)
- [4. Contract and schema testing](#contract)
- [5. API security testing](#security)
- [6. Performance of APIs](#performance)
- [7. Documentation testing](#documentation)
- [8. Tools](#tools)
- [9. Delivering the service](#delivery)
- [Words you'll meet](#glossary)

---

## 1. HTTP essentials {#http}

**In short:** every request has a method, a URL, headers and maybe a body;
every response has a status code, headers and maybe a body.

| Method | Meaning | Safe to repeat? |
|---|---|---|
| `GET` | Read | Yes |
| `POST` | Create / action | No — may create duplicates |
| `PUT` | Replace whole resource | Yes (idempotent) |
| `PATCH` | Change some fields | Depends |
| `DELETE` | Remove | Yes (idempotent) |

**Idempotent** means doing it twice has the same effect as doing it once.

| Status | Meaning | Example |
|---|---|---|
| 200 OK | Success with body | Read a booking |
| 201 Created | Resource created | New user |
| 204 No Content | Success, no body | Delete |
| 400 Bad Request | Client sent invalid data | Missing field |
| 401 Unauthorized | Not logged in / bad token | No token |
| 403 Forbidden | Logged in, but not allowed | User deleting someone else's order |
| 404 Not Found | Resource doesn't exist | Wrong id |
| 409 Conflict | Clashes with current state | Email already registered |
| 422 Unprocessable | Valid format, invalid meaning | End date before start date |
| 429 Too Many Requests | Rate limit hit | Too many logins |
| 500 Internal Server Error | Server bug | Unhandled exception |

A **500 is always a bug** — the client did something the server didn't
handle. The right answer to bad input is a 4xx with a helpful message.

```bash
curl -s -X POST https://restful-booker.herokuapp.com/auth \
  -H 'Content-Type: application/json' \
  -d '{"username":"admin","password":"password123"}'
# {"token":"33c5c29c057e171"}          ← a new random token each time
```

---

## 2. What to test on every endpoint {#endpoint-checklist}

**In short:** status code, body, headers, data saved, errors, auth and
speed — the same checklist for every endpoint.

| Check | Questions |
|---|---|
| **Status code** | Right code for success *and* for each kind of failure? |
| **Body** | Right fields, types, values? No extra sensitive fields (password hashes, internal ids)? |
| **Headers** | `Content-Type` correct? Caching and security headers present? |
| **State** | Was the data really saved/changed/deleted? Read it back. |
| **Validation** | Missing, wrong-type, too-long, empty, null, special characters |
| **Auth** | No token, expired token, another user's token, wrong role |
| **Idempotency** | Same `PUT`/`DELETE` twice; same `POST` twice (duplicate order?) |
| **Pagination / filters** | First/last page, page size limits, empty results, sorting |
| **Speed** | Response time within the agreed SLO |

---

## 3. Functional and negative testing {#functional}

**In short:** positive tests prove the endpoint works; negative tests prove
it fails safely — and negative tests find most of the bugs.

Real findings on the practice API (try them):

```bash
# 1. Wrong password returns 200 OK instead of 401
curl -s -o /dev/null -w "%{http_code}\n" -X POST https://restful-booker.herokuapp.com/auth \
  -H 'Content-Type: application/json' -d '{"username":"admin","password":"wrong"}'
# 200                                  ← expected 401; body is {"reason":"Bad credentials"}

# 2. Creating a booking with missing fields crashes the server
curl -s -X POST https://restful-booker.herokuapp.com/booking \
  -H 'Content-Type: application/json' -H 'Accept: application/json' \
  -d '{"firstname":"A"}' -w " [%{http_code}]\n"
# Internal Server Error [500]          ← expected 400 with a list of missing fields

# 3. Delete without a token is refused — correct
curl -s -o /dev/null -w "%{http_code}\n" -X DELETE https://restful-booker.herokuapp.com/booking/1
# 403
```

Findings 1 and 2 would each be a bug report. Finding 3 is a passing check
worth automating so it *stays* passing.

**Try it:** find two more bugs in Restful Booker. Ideas: send `totalprice`
as a string, send a checkout date before check-in, `PUT` with a
`Cookie: token=...` from a different login.

---

## 4. Contract and schema testing {#contract}

**In short:** a contract test checks the *shape* of requests and responses,
so a provider can't break its consumers without a test failing first.

Two approaches:

| Approach | How | Best when |
|---|---|---|
| **Schema validation** | Validate responses against JSON Schema / OpenAPI | You test one API against its published spec |
| **Consumer-driven contracts** (Pact) | Each consumer records what it needs; provider CI verifies it | Many internal services owned by different teams |

The framework page has a working
[schema contract test with Ajv](./automation-framework-implementation.md#extra-checks).

---

## 5. API security testing {#security}

**In short:** most API breaches come from broken authorization — one user
reaching another user's data — so test every endpoint with the wrong user.

The **OWASP API Security Top 10 (2023)** lists the most common API risks:

| # | Risk | How to test |
|---|---|---|
| API1 | **Broken Object Level Authorization (BOLA)** | Log in as user A, request user B's object by id — must be 403/404 |
| API2 | Broken Authentication | Weak tokens, no expiry, no rate limit on login |
| API3 | Broken Object Property Level Authorization | Can a user read or set fields they shouldn't (`"role":"admin"`)? |
| API4 | Unrestricted Resource Consumption | Huge page sizes, huge uploads, no rate limit |
| API5 | Broken Function Level Authorization | Normal user calling admin endpoints |
| API6 | Unrestricted Access to Sensitive Business Flows | Bots buying all stock, mass sign-ups |
| API7 | Server-Side Request Forgery (SSRF) | URL parameters that make the server call internal addresses |
| API8 | Security Misconfiguration | Verbose errors, open CORS, missing security headers |
| API9 | Improper Inventory Management | Old `/v1` endpoints still live and unprotected |
| API10 | Unsafe Consumption of APIs | Trusting third-party API data without validation |

Finding 1 in section 3 (200 on bad login) also touches API2: a client that
only checks the status code would think the login worked.

:::warning Only test systems you are allowed to test

Security testing a system without written permission can be illegal. Use
practice targets or a signed scope from the client. See the
[security testing page](./security-testing.md).

:::

---

## 6. Performance of APIs {#performance}

**In short:** APIs are the best place to load test — no browser needed, so
one machine can simulate hundreds of users.

Check response time per endpoint under normal load first, then under peak
load. The [performance page](./performance-testing.md) has a working k6 script.

---

## 7. Documentation testing {#documentation}

**In short:** the API docs are part of the product; test that every example
in them works and every documented error really happens.

- Every endpoint in the OpenAPI/Swagger spec exists — and nothing exists that isn't documented.
- Example requests in the docs run and return the documented response.
- Error codes and messages match the docs.
- Auth steps in the docs actually work for a new developer.

---

## 8. Tools {#tools}

**In short:** Postman for exploring and quick collections; code-based tools
for suites that live in Git and run in CI.

| Tool | Type | Good for |
|---|---|---|
| **curl** / HTTPie | CLI | Quick checks, bug report reproduction steps |
| **Postman** + Newman | GUI + CLI runner | Exploration, sharing collections, simple CI runs — see the [Postman guide](/docs/sdet-skills/postman/postman-guide) |
| **Playwright `request`** | Code (TS/JS) | API tests next to UI tests in one framework |
| **REST Assured** | Code (Java) | Java teams — see the [REST Assured guide](/docs/sdet-skills/rest-assured/rest-assured-guide) |
| **pytest + requests/httpx** | Code (Python) | Python teams |
| **Pact** | Contract testing | Many services, many teams |
| **Schemathesis** | Property-based | Generates many inputs from an OpenAPI spec to find crashes |
| **Burp Suite / OWASP ZAP** | Security proxies | Intercepting and attacking requests |

---

## 9. Delivering the service {#delivery}

**In short:** start from the spec, cover every endpoint with the checklist,
automate in CI, and report by endpoint.

1. Get the OpenAPI spec, a test environment and test accounts for **two users of each role**.
2. Build an endpoint inventory: method, path, auth needed, owner.
3. Apply the [endpoint checklist](#endpoint-checklist); log bugs.
4. Automate positive, negative, auth and contract checks; run on every pull request.
5. Report: endpoints covered, bugs by endpoint and severity, security findings, response times.

**Next:** [Web, mobile and desktop testing →](./web-mobile-desktop-testing.md)

---

## Words you'll meet {#glossary}

| Word | Meaning |
|---|---|
| **API** | Application Programming Interface — the way programs talk to each other. |
| **REST** | A common style of HTTP API built around resources (`/bookings/42`). |
| **GraphQL** | An API style where the client asks for exactly the fields it wants. |
| **OpenAPI / Swagger** | A standard file that describes every endpoint of a REST API. |
| **Idempotent** | Repeating the request has the same effect as doing it once. |
| **BOLA** | Broken Object Level Authorization — reaching another user's object by id. |
| **Token** | A string that proves who you are, sent with each request. |
| **CORS** | Cross-Origin Resource Sharing — browser rules on which sites may call an API. |
