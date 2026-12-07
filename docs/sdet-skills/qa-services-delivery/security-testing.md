---
title: "Security Testing and Cybersecurity Support"
description: "How to deliver security testing — authorization and rules of engagement, OWASP Top 10, automated scanning in CI (DAST, SAST, dependency scans), penetration testing phases, mobile and cloud checks, CVSS severity and the findings report."
sidebar_position: 9
level: advanced
tags: [qa, security-testing, penetration-testing, owasp, devsecops]
---

# Security Testing and Cybersecurity Support

Security testing looks at the product the way an attacker would: how could
someone read data they shouldn't, act as someone else, or take the system
down? QA companies sell it as automated scanning, manual penetration testing,
secure code review and ongoing security consulting.

:::warning Authorization comes first

Only test systems you own or have **written permission** to test, inside the
agreed scope and time window. Testing without permission can be a crime in
many countries, even with good intentions. For practice, use deliberately
vulnerable apps such as [OWASP Juice Shop](https://owasp.org/www-project-juice-shop/)
or the free [PortSwigger Web Security Academy](https://portswigger.net/web-security) labs.

:::

:::tip How to use this page

Sections 1–3 are what every QA engineer should know — the baseline security
checks you can add to any test cycle. Sections 4–7 describe the specialist
service. The CI commands in section 3 are shown for structure and were not run
for this page; run them against your own practice app.

:::

<LevelBadge level="advanced" />

<KeyTakeaways title="After this page you can">

- Set up a security engagement with a clear scope and rules of engagement
- Test for the most common web application risks (OWASP Top 10)
- Add automated DAST, SAST and dependency scans to CI
- Explain the phases of a penetration test and rate findings with CVSS
- Write a findings report developers can act on

</KeyTakeaways>

---

## Contents {#contents}

- [1. Scope and rules of engagement](#scope)
- [2. The OWASP Top 10 and baseline checks](#owasp)
- [3. Automated security testing in CI](#automated)
- [4. Penetration testing](#pentest)
- [5. Mobile, API and cloud security](#other-surfaces)
- [6. Rating and reporting findings](#reporting)
- [7. Cybersecurity support services](#cybersecurity-support)
- [8. What it takes](#what-it-takes)
- [Words you'll meet](#glossary)

---

## 1. Scope and rules of engagement {#scope}

**In short:** before any testing, get a signed document that says what you
may test, how, when, and who to call if something breaks.

```text
RULES OF ENGAGEMENT — <Client> — <dates>
In scope:       app.example.com, api.example.com (staging only), iOS app build 4.2
Out of scope:   production, third-party payment pages, employees (no phishing)
Allowed:        automated scanning (rate-limited), manual testing, test accounts ×4
Not allowed:    denial-of-service, data deletion, social engineering
Window:         Mon–Fri 09:00–18:00 IST, 3–14 Nov
Test accounts:  2 × customer, 1 × support agent, 1 × admin
Contacts:       security lead (phone), on-call engineer (phone)
Critical finds: report within 24 hours by phone + encrypted email; don't wait for the report
Data handling:  any real personal data found is not copied; note location only
Sign-off:       <client authorised signatory>, <vendor lead>
```

---

## 2. The OWASP Top 10 and baseline checks {#owasp}

**In short:** the OWASP Top 10 lists the most common serious web risks; a
QA engineer can check the basics of each during normal testing.

OWASP (the Open Worldwide Application Security Project) updates the list
every few years — check [owasp.org/Top10](https://owasp.org/Top10/) for the
current edition. The main risk themes, with checks you can run:

| Risk theme | What goes wrong | Baseline check |
|---|---|---|
| **Broken access control** | Users reach data or actions they shouldn't | Change ids in URLs/requests; call admin endpoints as a normal user |
| **Security misconfiguration** | Default settings, verbose errors, open storage | Look for stack traces, directory listings, missing security headers |
| **Cryptographic failures** | Data not encrypted, weak algorithms | HTTPS everywhere; no sensitive data in URLs or local storage |
| **Injection** | Input runs as code: SQL, commands, scripts (XSS) | Enter `'`, `"`, `<script>alert(1)</script>` in fields; watch for errors or execution |
| **Insecure design** | The logic itself is unsafe | Can a coupon be applied twice? Can a refund exceed the payment? |
| **Authentication failures** | Weak login and session handling | Brute force limits, password rules, session ends on logout, MFA bypass |
| **Vulnerable / outdated components & supply chain** | Old libraries with known holes | Dependency scan (section 3) |
| **Integrity failures** | Unsigned updates, unsafe deserialization | Updates and CI artifacts are signed/verified |
| **Logging and alerting failures** | Attacks go unnoticed | Do failed logins and permission errors appear in logs/alerts? |
| **Server-side request forgery / exception handling** | Server fetches attacker URLs; errors leak or fail open | URL inputs can't reach internal addresses; errors fail safely |

### Security headers to check on every web app

| Header | Purpose |
|---|---|
| `Strict-Transport-Security` | Forces HTTPS |
| `Content-Security-Policy` | Limits where scripts can load from (blocks many XSS attacks) |
| `X-Content-Type-Options: nosniff` | Stops browsers guessing file types |
| `X-Frame-Options` / CSP `frame-ancestors` | Stops clickjacking (your page in someone's iframe) |
| Cookie flags `Secure`, `HttpOnly`, `SameSite` | Protect session cookies |

```bash
curl -sI https://example.com | grep -iE 'strict-transport|content-security|x-content-type|x-frame|set-cookie'
```

**Try it:** in the PortSwigger Web Security Academy, finish the first
"Access control" and "SQL injection" labs. Write each finding as a bug report.

---

## 3. Automated security testing in CI {#automated}

**In short:** three kinds of scanner run automatically — SAST reads the code,
dependency scanning checks libraries, DAST attacks the running app.

| Type | What it does | Tools |
|---|---|---|
| **SAST** (Static Application Security Testing) | Reads source code for risky patterns | Semgrep, SonarQube, CodeQL |
| **SCA** (Software Composition Analysis) / dependency scan | Finds libraries with known vulnerabilities (CVEs) | Trivy, `npm audit`, OWASP Dependency-Check, Dependabot, Snyk |
| **Secret scanning** | Finds keys and passwords committed to Git | Gitleaks, GitHub secret scanning |
| **DAST** (Dynamic Application Security Testing) | Crawls and attacks the running app | OWASP ZAP, Burp Suite (Pro scanner) |
| **Container / IaC scan** | Checks images and Terraform/Kubernetes files | Trivy, Checkov |

Example CI steps (structure only — tune rules and targets for the client):

```yaml title=".github/workflows/security.yml (excerpt)"
      - name: SAST — Semgrep
        run: pipx run semgrep scan --config auto --error

      - name: Dependencies and secrets — Trivy
        run: trivy fs --scanners vuln,secret --severity HIGH,CRITICAL --exit-code 1 .

      - name: DAST — ZAP baseline (passive scan of staging)
        run: |
          docker run --rm -v "$PWD:/zap/wrk" ghcr.io/zaproxy/zaproxy:stable \
            zap-baseline.py -t https://staging.example.com -r zap-report.html
```

Rules for scanners:

- **Triage every result.** Scanners produce false positives; a human decides.
- **Gate on new HIGH/CRITICAL only**, or teams switch the scanner off.
- The ZAP *baseline* scan is passive (it watches, doesn't attack). Active scans
  need permission and a non-production target.

---

## 4. Penetration testing {#pentest}

**In short:** a penetration test is a time-boxed manual attack by a skilled
tester, following fixed phases, to find what scanners miss — especially logic
and access-control flaws.

| Phase | Work |
|---|---|
| 1. Planning and scoping | Rules of engagement (section 1), test accounts, goals |
| 2. Reconnaissance | Map the app: pages, endpoints, roles, technologies, subdomains in scope |
| 3. Threat modelling | Where is the valuable data? Who would attack it, how? |
| 4. Vulnerability analysis | Scanners + manual review of each risky area |
| 5. Exploitation | Safely prove impact — minimum needed, no damage |
| 6. Reporting | Findings, evidence, severity, fixes (section 6) |
| 7. Re-test | Confirm fixes work |

Types by knowledge given to the tester:

| Type | Tester gets | Finds |
|---|---|---|
| **Black box** | Only the URL | What an outsider finds; slowest |
| **Grey box** | Accounts for each role, API docs | Most common for apps — good coverage per day |
| **White box** | Source code, architecture | Deepest; combines with secure code review |

Well-known methodologies: OWASP WSTG (Web Security Testing Guide), PTES
(Penetration Testing Execution Standard), OWASP MASTG for mobile.

---

## 5. Mobile, API and cloud security {#other-surfaces}

**In short:** each surface has its own standard checklist — use it rather
than inventing one.

| Surface | Standard | Typical checks |
|---|---|---|
| Mobile apps | OWASP MASVS / MASTG | Data stored on device, certificate pinning, reverse engineering, insecure deep links |
| APIs | OWASP API Security Top 10 | BOLA, auth, rate limits — see the [API testing page](./api-testing.md#security) |
| Cloud | CIS Benchmarks, provider guides | Public storage buckets, over-broad IAM roles, open ports, logging off |
| IoT | OWASP IoT guidance | Default passwords, unencrypted traffic, firmware updates |
| LLM features | OWASP Top 10 for LLM Applications | Prompt injection, data leakage — see the [AI testing page](./ai-product-and-llm-testing.md#safety) |

---

## 6. Rating and reporting findings {#reporting}

**In short:** rate each finding with CVSS plus business context, and give
developers exact steps to reproduce and a concrete fix.

**CVSS** (Common Vulnerability Scoring System) gives a 0–10 score from
factors like how the attack is launched, how complex it is, and the impact on
confidentiality, integrity and availability.

| CVSS score | Rating |
|---|---|
| 9.0–10.0 | Critical |
| 7.0–8.9 | High |
| 4.0–6.9 | Medium |
| 0.1–3.9 | Low |

### Finding template

```text
ID / Title:    SEC-07 — Any customer can read other customers' invoices (IDOR)
Severity:      High (CVSS 3.1: 7.5 — adjust with the client's context)
Affected:      GET /api/invoices/{id}  (staging, build 2.8.1)
Description:   The endpoint checks that the user is logged in but not that the invoice belongs to them.
Steps:         1) Log in as customer A  2) GET /api/invoices/1043 (belongs to customer B)
Evidence:      Request/response pair (personal data redacted)
Impact:        Names, addresses and order history of all customers can be read.
Fix:           Check invoice.owner_id == current_user.id on the server; add a test for it.
References:    OWASP API1:2023 BOLA
```

The report opens with an **executive summary**: overall risk, number of
findings by severity, the top three to fix first.

---

## 7. Cybersecurity support services {#cybersecurity-support}

**In short:** beyond one-off tests, clients buy ongoing security help —
code review, risk management, compliance evidence and advice.

| Service | What you deliver |
|---|---|
| **Secure code review** | Manual review of risky code (auth, payments, file upload) plus SAST triage |
| **Cloud security review** | IAM, network, storage and logging review against CIS Benchmarks |
| **Cyber risk management** | Risk register, threat models, remediation tracking |
| **Security consulting** | Secure SDLC design, training, policies |
| **Compliance support** | Evidence for SOC 2, ISO/IEC 27001, PCI DSS audits (testing records, scan reports) |
| **Re-testing / retainer** | Scheduled re-tests after releases and after fixes |

When clients need it: before launch, after big changes or new integrations,
when regulations change, and as a regular preventive check.

---

## 8. What it takes {#what-it-takes}

**In short:** strong HTTP, web and networking basics; hands-on lab practice;
and the judgement to prove impact without causing harm.

| Level | Skills | Practice / certifications |
|---|---|---|
| QA engineer adding security | OWASP Top 10, headers, running scanners, access-control checks | PortSwigger Academy (free), ISTQB Security Tester (CT-SEC) |
| Security tester | Burp Suite in depth, auth/session attacks, API security, reporting | Burp Suite Certified Practitioner, eJPT |
| Penetration tester | Exploitation, networks, cloud, scripting, mobile | OSCP, OSWE, cloud-security certifications |

**Next:** [Accessibility testing →](./accessibility-testing.md)

---

## Words you'll meet {#glossary}

| Word | Meaning |
|---|---|
| **Rules of engagement** | The signed agreement on what, how and when you may test. |
| **XSS** | Cross-Site Scripting — attacker's script runs in another user's browser. |
| **IDOR** | Insecure Direct Object Reference — changing an id to reach someone else's data (same idea as BOLA). |
| **CVE** | Common Vulnerabilities and Exposures — the public id of a known vulnerability. |
| **CVSS** | Common Vulnerability Scoring System — 0–10 severity score. |
| **False positive** | A scanner warning that is not a real problem. |
| **IAM** | Identity and Access Management — who can do what in a cloud account. |
| **Secure SDLC** | Building security checks into every step of the software development life cycle. |
