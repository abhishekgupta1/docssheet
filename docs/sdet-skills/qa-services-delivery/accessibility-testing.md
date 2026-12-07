---
title: "Accessibility Testing and WCAG Audits"
description: "How to deliver accessibility testing — WCAG 2.2 principles, the laws that use it (EAA, ADA, Section 508), automated scans with axe-core, manual keyboard and screen-reader testing, and the full audit report."
sidebar_position: 10
level: intermediate
tags: [qa, accessibility, a11y, wcag, axe-core, compliance]
---

# Accessibility Testing and WCAG Audits

Accessibility (often written **a11y** — "a", 11 letters, "y") means people
with disabilities can use the product: people who are blind and use screen
readers, people who can't use a mouse, people with low vision, colour
blindness, hearing loss, or cognitive disabilities. It is also a legal
requirement in many markets, which is why clients buy **accessibility audits**.

:::tip How to use this page

Do the **Try it** tasks with a real screen reader — VoiceOver is built into
macOS and iOS, NVDA is free on Windows, TalkBack is built into Android. Ten
minutes with a screen reader teaches more than any checklist. The automated
check in section 4 is part of the [tested framework](./automation-framework-implementation.md#extra-checks).

:::

<LevelBadge level="intermediate" />

<KeyTakeaways title="After this page you can">

- Explain WCAG's four principles and its A / AA / AAA levels
- Name the main laws that require accessibility and what they apply to
- Run automated checks and explain what they can't find
- Test with keyboard only and with a screen reader
- Deliver a full audit report with a compliance score and fix roadmap

</KeyTakeaways>

---

## Contents {#contents}

- [1. WCAG in one page](#wcag)
- [2. The laws](#laws)
- [3. The audit process](#audit-process)
- [4. Automated testing](#automated)
- [5. Manual testing](#manual)
- [6. Common failures and fixes](#common-failures)
- [7. The audit report](#report)
- [8. What it takes](#what-it-takes)
- [Words you'll meet](#glossary)

---

## 1. WCAG in one page {#wcag}

**In short:** WCAG (Web Content Accessibility Guidelines, from the W3C) is
the standard almost every law points to; most laws require level **AA**.

**Four principles — POUR:**

| Principle | Meaning | Example success criteria |
|---|---|---|
| **Perceivable** | Users can see or hear the content | Text alternatives for images; captions; colour contrast |
| **Operable** | Users can use every control | Keyboard access; no keyboard traps; enough time; visible focus |
| **Understandable** | Content and behaviour make sense | Labels and instructions; clear error messages; consistent navigation |
| **Robust** | Works with assistive technology | Correct names, roles and states for controls |

**Levels:** A (minimum) → **AA** (the usual legal target) → AAA (highest,
not required for whole sites).

**Versions:** WCAG 2.0 (2008) → 2.1 (2018, added mobile and low-vision criteria) →
**2.2** (2023, added criteria such as *Focus Not Obscured*, *Target Size (Minimum)*,
*Accessible Authentication*, *Dragging Movements*). Each version includes
the previous one, so meeting 2.2 AA also meets 2.1 AA.

---

## 2. The laws {#laws}

**In short:** the EU, US and many other countries require accessible
digital products; which law applies depends on market, sector and who the client is.

| Law / standard | Where | Applies to (simplified) | Technical target |
|---|---|---|---|
| **European Accessibility Act (EAA)** | EU | Many consumer products and services, including e-commerce, banking, e-books, transport ticketing; applies since 28 June 2025; micro-enterprises partly exempt | EN 301 549 (which maps to WCAG 2.1 AA) |
| **ADA** (Americans with Disabilities Act) | US | Businesses open to the public — courts have applied it to websites and apps | Courts and settlements usually point to WCAG 2.x AA |
| **Section 508** | US | Federal agencies and what they buy | WCAG 2.0 AA (via the 508 standards) |
| **Accessibility for Ontarians with Disabilities Act (AODA)** | Ontario, Canada | Public sector and larger organisations | WCAG 2.0 AA |
| **Equality Act 2010 + public sector regulations** | UK | Service providers; public sector sites have specific rules | WCAG 2.2 AA for public sector |

This is a summary for planning, not legal advice. Tell clients to confirm
their obligations with a lawyer; your job is to test against the technical standard.

---

## 3. The audit process {#audit-process}

**In short:** agree the scope, test a representative sample with tools *and*
people, then report every issue against a WCAG criterion with a fix.

```text
Discovery ──▶ Scope & sample ──▶ Automated scan ──▶ Manual audit ──▶ Report & roadmap ──▶ Re-test
```

1. **Scope:** which sites/apps, which WCAG version and level (usually 2.2 AA).
2. **Sample:** key templates and journeys — home, search, product, sign-up,
   login, checkout, account, forms, error states. Not every page; every *kind* of page.
3. **Automated scan** of the sample (section 4).
4. **Manual audit** of each page and journey (section 5).
5. **Report** with score, issues and roadmap (section 7).
6. **Re-test** after fixes; issue an accessibility statement if the client wants one.

---

## 4. Automated testing {#automated}

**In short:** automated tools find a useful share of issues fast — missing
alt text, contrast, missing labels — but most WCAG criteria need a human.

Estimates vary, but automated tools are usually said to catch roughly a third
to a half of issues. They can tell an image has *no* alt text; they can't
tell the alt text is *wrong*.

| Tool | Use |
|---|---|
| **axe-core** (Deque) | Engine behind many tools; runs in tests via `@axe-core/playwright`, `axe-webdriverjs` |
| **axe DevTools** browser extension | Manual page scans |
| **Lighthouse** | Accessibility score in Chrome DevTools |
| **WAVE** (WebAIM) | Visual overlay of issues on the page |
| **Accessibility Insights** (Microsoft) | Guided manual + automated checks |
| **Pa11y** | CLI and CI scanning of many URLs |

The framework's automated check (tested on the practice site):

```ts title="tests/a11y/login.a11y.spec.ts"
// tests/a11y/login.a11y.spec.ts — automated WCAG checks; catches roughly a third of issues, not all
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('login page has no serious WCAG 2.2 A/AA violations @a11y', async ({ page }) => {
  await page.goto('/');

  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();

  const serious = results.violations.filter(v => ['serious', 'critical'].includes(v.impact ?? ''));
  for (const v of serious) console.log(`${v.id}: ${v.help} (${v.nodes.length} elements)`);
  expect(serious).toEqual([]);
});
```

Run it on every pull request for key pages, so new issues are caught before
they ship. Scan pages in different **states** too — open menus, error
messages, modals — not only the first load.

---

## 5. Manual testing {#manual}

**In short:** test with the keyboard, a screen reader, zoom and contrast
tools — the way disabled users actually use the product.

### Keyboard-only test

| Check | Pass when |
|---|---|
| `Tab` reaches every control | Links, buttons, fields, menus, custom widgets |
| Focus is visible | You can always see where you are |
| Order makes sense | Follows the visual/reading order |
| No traps | You can `Tab` out of every widget, including modals and embedded players |
| Keys work | `Enter`/`Space` activate, `Esc` closes dialogs, arrows move in menus/tabs |
| Skip link | "Skip to main content" at the top of long pages |

### Screen-reader test

| Screen reader | Platform |
|---|---|
| **NVDA** (free), JAWS | Windows |
| **VoiceOver** | macOS, iOS (built in) |
| **TalkBack** | Android (built in) |

Check that every control announces a **name** ("Add to cart, button"), its
**role**, and its **state** ("expanded", "checked"); headings form a sensible
outline; images have meaningful alt text (or are hidden if decorative);
errors and updates (like "Item added") are announced.

### Visual checks

- **Contrast:** text 4.5:1 (large text 3:1); UI components and focus indicators 3:1.
- **Zoom to 200%** and **reflow at 320 px width** — no loss of content, no sideways scrolling.
- **Text spacing** increased — nothing cut off.
- **Colour alone** never carries meaning (errors need text or an icon too).
- **Motion:** animations can be paused; respects "reduce motion".

**Try it:** unplug the mouse (or don't touch the trackpad) and complete a
purchase on [Sauce Demo](https://www.saucedemo.com) using only the keyboard.
Then turn on VoiceOver (`Cmd + F5` on a Mac) and try again. Write down every
point where you got stuck.

---

## 6. Common failures and fixes {#common-failures}

**In short:** a small set of problems appears on almost every site; knowing
them speeds up every audit.

| Failure | WCAG criterion | Fix |
|---|---|---|
| Images without alt text | 1.1.1 Non-text Content | Meaningful `alt`; `alt=""` for decorative images |
| Low contrast text | 1.4.3 Contrast (Minimum) | Darker text or lighter background to reach 4.5:1 |
| Inputs without labels | 1.3.1, 3.3.2, 4.1.2 | `<label for>` or `aria-label` |
| `div` used as a button | 2.1.1 Keyboard, 4.1.2 Name, Role, Value | Use `<button>` |
| Focus outline removed | 2.4.7 Focus Visible | Keep or restyle the outline, never `outline: none` alone |
| Errors shown only in red | 1.4.1 Use of Color, 3.3.1 Error Identification | Add text and an icon; link error to field |
| Modal doesn't trap/restore focus | 2.4.3 Focus Order | Move focus into the dialog; return it on close |
| Tiny tap targets | 2.5.8 Target Size (Minimum) (2.2) | At least 24 × 24 CSS px or enough spacing |
| Captcha/puzzle login | 3.3.8 Accessible Authentication (2.2) | Allow password managers, paste, or other methods |

---

## 7. The audit report {#report}

**In short:** the report gives a compliance picture for managers and exact,
fixable issues for developers.

```text
1. Summary: standard tested (WCAG 2.2 AA), scope, overall compliance score,
   number of issues by severity, top 5 barriers for users
2. Scorecard: each WCAG criterion — Pass / Fail / Not applicable
3. Issues (one per row):
   ID | Page/flow | WCAG criterion | Severity | Who is affected | Steps / element | Fix | Screenshot
4. Roadmap: blockers first (users can't complete a journey), then high-impact templates,
   then the rest; with re-test dates
5. Method: tools, browsers, assistive technologies and versions used
```

**Severity for accessibility** is about users: a *blocker* stops a user
group completing a key task (for example checkout impossible with a keyboard).

---

## 8. What it takes {#what-it-takes}

**In short:** WCAG knowledge, fluency with at least two screen readers, basic
HTML/ARIA, and the ability to explain fixes to developers and designers.

- **Knowledge:** WCAG 2.2 success criteria and the W3C "Understanding" docs;
  HTML semantics; when (and when not) to use ARIA (Accessible Rich Internet Applications attributes).
- **Tools:** axe, Lighthouse, a contrast checker, NVDA + VoiceOver + TalkBack.
- **Certifications:** IAAP CPACC (concepts) and WAS (Web Accessibility
  Specialist, technical); the US DHS **Trusted Tester** programme for Section 508.
- **Best practice:** include disabled users in testing when the budget allows —
  expert audits and real users find different issues.

**Next:** [AI product and LLM testing →](./ai-product-and-llm-testing.md)

---

## Words you'll meet {#glossary}

| Word | Meaning |
|---|---|
| **a11y** | Short for accessibility. |
| **Assistive technology** | Tools disabled people use: screen readers, switch devices, magnifiers, voice control. |
| **Screen reader** | Software that reads the screen aloud and lets users navigate by keyboard or gestures. |
| **ARIA** | HTML attributes that add names, roles and states for assistive technology. |
| **Alt text** | A text description of an image, read by screen readers. |
| **EN 301 549** | The European standard for accessible ICT, which includes WCAG criteria. |
| **Reflow** | Content fits a narrow screen without scrolling sideways. |
