---
title: "Industry Testing Playbooks"
description: "What changes when you test for each industry — e-commerce, healthcare, fintech, gaming, IoT, blockchain, e-learning, AI and big data, business SaaS and startups — with top risks, must-test checklists and regulations."
sidebar_position: 12
level: intermediate
tags: [qa, domain-testing, ecommerce, healthcare, fintech, iot, gaming]
---

# Industry Testing Playbooks

The same testing skills apply everywhere, but each industry has its own
**risks, rules and users**. A QA company that sells "healthcare testing" or
"e-commerce testing" is selling domain knowledge: knowing what breaks in that
world, what the law demands, and what the client's users will not forgive.

:::tip How to use this page

Use each playbook as a starting checklist in the discovery phase of a new
client. Add the top risks to your test strategy, then design tests with the
techniques from [manual and functional testing](./manual-and-functional-testing.md).
Regulations are named so you know what to ask about — confirm the details with the client.

:::

<LevelBadge level="intermediate" />

<KeyTakeaways title="After this page you can">

- Name the top risks and regulations for ten industries
- Start a test strategy for a new domain from a checklist instead of a blank page
- Ask the right compliance questions in a discovery call

</KeyTakeaways>

---

## Contents {#contents}

- [E-commerce](#ecommerce)
- [Healthcare](#healthcare)
- [Fintech and banking](#fintech)
- [Gaming](#gaming)
- [IoT](#iot)
- [Blockchain and Web3](#blockchain)
- [E-learning](#elearning)
- [AI and big data](#ai-big-data)
- [Business software (SaaS / B2B)](#saas)
- [Startups](#startups)
- [Summary table](#summary)

---

## E-commerce {#ecommerce}

**In short:** every bug costs sales directly, and traffic peaks (sales,
holidays) are when bugs hurt most.

| Top risks | Must test |
|---|---|
| Checkout and payment failures | Every payment method, 3-D Secure, declines, refunds, partial refunds |
| Wrong prices and promotions | Discount stacking, coupon limits, tax and currency rounding |
| Stock errors | Overselling on the last item, two users buying it at once |
| Peak traffic | Load and spike tests before sale events |
| Search and filters | Relevance, zero results, filters combined |
| Mobile experience | Most shoppers are on phones |

**Rules to ask about:** PCI DSS (card data), GDPR/consumer-protection laws,
EAA accessibility for EU shops.

---

## Healthcare {#healthcare}

**In short:** errors can harm patients and leak the most sensitive personal
data there is, so accuracy, privacy and audit trails come first.

| Top risks | Must test |
|---|---|
| Wrong patient data shown | Patient matching, records never mixed between patients |
| Privacy breaches | Role-based access (doctor, nurse, admin, patient), audit logs of every access |
| Integration errors | HL7 / FHIR (healthcare data standards) messages with labs, pharmacies, insurers |
| Clinical calculations | Dosages, units (mg vs mcg), rounding, time zones for medication schedules |
| Availability | Failover, offline behaviour in clinics |

**Rules to ask about:** HIPAA (US), GDPR special-category data (EU), and —
if the software is a medical device — IEC 62304 and FDA/EU MDR requirements.
Test data must be **synthetic**; never use real patient data.

---

## Fintech and banking {#fintech}

**In short:** money must never be lost, doubled or wrongly rounded, and every
action must be secure and auditable.

| Top risks | Must test |
|---|---|
| Wrong balances | Transactions, rounding, currency conversion, fees |
| Double processing | Retries and timeouts must not pay twice (idempotency keys) |
| Fraud and security | Strong authentication, session security, BOLA on accounts |
| Reconciliation | Your records match the bank's/processor's at day end |
| Dates | Cut-off times, weekends, holidays, time zones, month ends, leap years |

**Rules to ask about:** PCI DSS, PSD2 strong customer authentication (EU),
KYC/AML (know-your-customer, anti-money-laundering) flows, local central bank rules.

---

## Gaming {#gaming}

**In short:** players notice everything — frame drops, balance issues,
cheats — and releases hit huge audiences at once.

| Top risks | Must test |
|---|---|
| Performance | Frame rate, load times, memory on low-end devices and consoles |
| Gameplay | Progression, balance, save/load, achievements |
| Multiplayer | Latency, desync, matchmaking, disconnect/reconnect |
| Monetisation | In-app purchases, receipts, restoring purchases |
| Cheating | Client-side values the server trusts |
| Platform certification | Console and store requirements |

**Rules to ask about:** platform certification (console makers' requirement
lists), age ratings, loot-box rules in some countries.

---

## IoT {#iot}

**In short:** software meets hardware and unreliable networks — devices must
keep working offline, update safely and resist attacks.

| Top risks | Must test |
|---|---|
| Connectivity | Pairing, weak signal, reconnect, offline mode, data sync afterwards |
| Firmware updates | Over-the-air updates, power loss mid-update, rollback |
| Security | Default passwords, unencrypted traffic, exposed ports |
| Scale | Thousands of devices reporting at once (simulate them) |
| Hardware variety | Sensor ranges, battery levels, temperature |

**Rules to ask about:** product-security laws such as the EU Cyber Resilience
Act and UK PSTI rules for connected consumer products; radio certifications.

---

## Blockchain and Web3 {#blockchain}

**In short:** deployed smart contracts are hard or impossible to change and
bugs can lose funds instantly, so testing before deployment is critical.

| Top risks | Must test |
|---|---|
| Smart contract bugs | Unit and property/fuzz tests (Foundry, Hardhat), known patterns like re-entrancy |
| Wallet flows | Connect, sign, reject, wrong network, insufficient gas |
| Transaction states | Pending, failed, replaced, slow confirmation |
| Front end ↔ chain | UI shows the real on-chain state |
| Security | Independent smart-contract audit before mainnet |

Test on **testnets** and local chains first; mainnet mistakes cost real money.

---

## E-learning {#elearning}

**In short:** learners of every age and ability, on every device — and
progress, grades and certificates must never be lost.

| Top risks | Must test |
|---|---|
| Progress and grading | Saving progress, quiz scoring, certificates |
| Content playback | Video, captions, slow networks |
| Accessibility | Often a legal requirement for education |
| Integrations | LMS standards: SCORM, xAPI, LTI |
| Peaks | Exam times and term starts |

**Rules to ask about:** accessibility laws, children's privacy (COPPA in the
US, GDPR rules for children in the EU), FERPA for US student records.

---

## AI and big data {#ai-big-data}

**In short:** the product is only as good as its data — test the data
pipelines and the model output, not just the screens.

| Top risks | Must test |
|---|---|
| Data quality | Missing, duplicate, out-of-range values; schema changes upstream |
| Pipeline correctness | Row counts and totals match between stages; late and duplicate events |
| Model quality | Accuracy on a held-out test set; drift over time; bias across groups |
| AI features | See [AI product and LLM testing](./ai-product-and-llm-testing.md) |
| Scale | Jobs finish in time on full data volumes |

Tools: Great Expectations or dbt tests for data checks; SQL for
reconciliation (see the [SQL cheat sheet](/cheatsheets/sql)).

---

## Business software (SaaS / B2B) {#saas}

**In short:** many customers share one system, each with its own settings,
roles and integrations — one customer must never see another's data.

| Top risks | Must test |
|---|---|
| Tenant isolation | Customer A never sees customer B's data (multi-tenancy) |
| Roles and permissions | Every role × every feature matrix |
| Configuration | Feature flags and per-customer settings combinations |
| Integrations | SSO (SAML/OIDC), webhooks, public API, imports/exports |
| Upgrades | Data migrations; existing customers' data after release |

**Rules to ask about:** SOC 2 and ISO/IEC 27001 (customers ask for them),
GDPR data processing terms.

---

## Startups {#startups}

**In short:** speed matters more than completeness; test the few flows that
make or lose the business, and build habits that scale later.

- Start with a **risk-based smoke checklist** for the core journey.
- Automate the core journey early (one framework, CI from day one).
- Exploratory testing before every release instead of big test-case libraries.
- Add performance and security checks before launches and fundraising
  demos — investors and enterprise customers ask.
- Keep a simple bug process; don't import enterprise process too early.

---

## Summary table {#summary}

| Industry | #1 risk | Key regulation / standard to ask about |
|---|---|---|
| E-commerce | Checkout and payments | PCI DSS, EAA |
| Healthcare | Wrong or leaked patient data | HIPAA, GDPR, IEC 62304 |
| Fintech | Money wrong or doubled | PCI DSS, PSD2, KYC/AML |
| Gaming | Performance and fairness | Platform certification |
| IoT | Offline behaviour and security | Cyber Resilience Act, radio certification |
| Blockchain | Irreversible contract bugs | Smart-contract audit |
| E-learning | Lost progress, accessibility | Accessibility laws, COPPA, FERPA |
| AI / big data | Bad data, wrong answers | EU AI Act for high-risk AI |
| SaaS / B2B | Tenant data leaks | SOC 2, ISO/IEC 27001 |
| Startups | Core journey broken | — |

**Try it:** pick the industry you work in (or want to). Write a one-page
test strategy using its playbook: top five risks, which testing types, which
tools, and which regulation questions you'd ask in discovery.

**Next:** [QA management, teams and hiring →](./qa-management-teams-and-hiring.md)

---

## Words you'll meet {#glossary}

| Word | Meaning |
|---|---|
| **PCI DSS** | Payment Card Industry Data Security Standard — rules for handling card data. |
| **HIPAA** | US law protecting health information. |
| **HL7 / FHIR** | Standards for exchanging healthcare data between systems. |
| **PSD2** | EU payments directive; requires strong customer authentication. |
| **SOC 2** | A US audit report on a service company's security controls. |
| **Multi-tenancy** | Many customers (tenants) share one system but must be kept apart. |
| **Testnet** | A practice blockchain where coins have no real value. |
| **SCORM / xAPI / LTI** | Standards that let courses and tools plug into learning platforms. |
| **Data drift** | Real-world data slowly changes so a model gets less accurate. |
