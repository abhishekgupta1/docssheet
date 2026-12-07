---
title: "Playwright Cheat Sheet"
description: "A beginner-to-advanced reference for Playwright — install, anatomy of a test, locators, waiting, assertions, fixtures, mocking, auth, debugging, and CI."
sidebar_position: 2
level: intermediate
tags: [playwright, sdet, test-automation, e2e, cheat-sheet]
hide_table_of_contents: true
image: /img/social/playwright.png
---

# Playwright cheatsheet

Learn Playwright step by step, from installing it to running sharded tests in
CI. Each section has three parts:

- **In short** — the idea in one sentence.
- **Example** — code with a comment on what each line does.
- **Try it** — a tiny exercise to check you understood.

Want the longer story behind a topic? The [complete guide](/docs/sdet-skills/playwright/playwright-guide)
walks through it in more depth, including architecture, the Page Object Model,
CI setup, and interview Q&A.

<a class="topic-crosslink" href="/docs/sdet-skills/playwright/playwright-guide">📖 Full guide: Playwright →</a>

<LevelBadge level="intermediate" />

:::tip How to use this page
The examples use TypeScript. Go through **Part 1** in order. Move to **Part 2**
once you can write a test with locators and assertions, and to **Part 3** when
you are building a suite or running it in CI. Type the examples yourself
instead of copying them.

:::

## Contents {#contents}

**[Part 1 — Beginner](#part-1)**:
[What Playwright is](#what-is-playwright) ·
[Install & config](#install) ·
[Anatomy of a test](#anatomy) ·
[Locators — priority order](#locators)

**[Part 2 — Core](#part-2)**:
[Waiting](#waiting) ·
[Assertions](#assertions) ·
[Fixtures](#fixtures) ·
[Network mocking](#mocking) ·
[Common mistakes](#gotchas)

**[Part 3 — Advanced](#part-3)**:
[Auth: reuse a session](#auth) ·
[Real-world UI](#real-world-ui) ·
[Debugging toolkit](#debugging) ·
[CI](#ci) ·
[Rules of thumb](#rules)

## Part 1 — Beginner {#part-1}

<div class="cheat-sheet cheat-sheet--sdet cheat-sheet--stack">

<div class="cheat-card">

#### 1. What Playwright is {#what-is-playwright}

**In short:** Playwright automates a real browser for end-to-end tests, and
comes with its own test runner.

Its main pieces fit inside each other:

- **Browser** — a single browser process (Chromium, Firefox, or WebKit) that Playwright downloads and manages.
- **BrowserContext** — an isolated, incognito-like session inside a browser, with its own cookies, storage, and cache. It is cheap to create, and it is Playwright's unit of test isolation.
- **Page** — a tab within a context. Most of the API (`page.click`, `page.goto`, `page.locator`) hangs off this.
- **Test runner** (`@playwright/test`) — the framework on top: fixtures, parallelization, retries, reporters, trace/video capture, and `expect` assertions.

**Try it:** say which of these gives each test its isolation. (Answer: the
BrowserContext.)

</div>

<div class="cheat-card">

#### 2. Install & config {#install}

**In short:** one command creates a project, and one config file controls how
tests run.

```bash
npm init playwright@latest   # create a new Playwright project
npx playwright install       # download the browsers
npx playwright test          # run all tests
```

```ts
// playwright.config.ts
export default defineConfig({
  testDir: './tests',                                          // where the tests live
  retries: process.env.CI ? 2 : 0,                             // retry twice in CI, never locally
  use: { trace: 'on-first-retry' },                            // record a trace when a test is retried
  projects: [{ name: 'chromium', use: devices['Desktop Chrome'] }],   // run in desktop Chrome
});
```

**Try it:** install a project and run its example test.

</div>

<div class="cheat-card">

#### 3. Anatomy of a test {#anatomy}

**In short:** a test gets a `page`, performs actions, then asserts.

```ts
import { test, expect } from '@playwright/test';          // the runner and assertions
test.describe('Login', () => {                             // group related tests
  test.beforeEach(async ({ page }) => {                    // runs before every test in the group
    await page.goto('/login');                             // open the login page
  });
  test('valid creds redirect', async ({ page }) => {       // one test, given a fresh page
    await page.getByLabel('Username').fill('abhishek');    // type into the field labelled Username
    await page.getByRole('button', { name: 'Sign in' }).click();   // click the Sign in button
    await expect(page).toHaveURL(/dashboard/);             // check we landed on the dashboard
  });
});
```

**Try it:** change the test to fill in a password field too.

</div>

<div class="cheat-card">

#### 4. Locators — priority order {#locators}

**In short:** a locator says which element you mean. Prefer ones based on what
users see.

```ts
page.getByRole('button', { name: 'Submit' });   // by role and name — first choice
page.getByLabel('Username');                    // by form label
page.getByPlaceholder('Search…');               // by placeholder text
page.getByText('Welcome');                      // by visible text
page.getByTestId('user-menu');                  // by test id; CSS/XPath is the last resort
```

```ts
// chaining / filtering
page.getByRole('row', { name: 'Invoice #1042' })          // find the row
  .getByRole('button', { name: 'Delete' });               // then the button inside it
page.getByRole('listitem').filter({ hasText: 'A' });      // keep only items containing "A"
page.getByRole('listitem').nth(2);                        // the third item (counting from 0)
```

**Try it:** find a button with `getByRole`, then find it again with `getByText`.

</div>

</div>

## Part 2 — Core {#part-2}

<div class="cheat-sheet cheat-sheet--sdet cheat-sheet--stack">

<div class="cheat-card">

#### 5. Waiting {#waiting}

**In short:** Playwright waits for elements before each action, so you rarely
wait by hand.

```ts
// auto-waits before every action — no sleeps needed
await page.waitForURL('**/dashboard');                                  // wait until the URL matches
await locator.waitFor({ state: 'visible' });                            // wait until the element is visible
await page.waitForResponse(r => r.url().includes('/api/orders'));       // wait for a specific API response
```

Anti-pattern: `page.waitForTimeout(3000)`. Never commit a hard sleep.

**Try it:** click a button that loads data, and wait for its API response.

</div>

<div class="cheat-card">

#### 6. Assertions {#assertions}

**In short:** web-first assertions retry until they pass or time out.

```ts
await expect(locator).toBeVisible();                       // element is visible
await expect(locator).toHaveText('Order confirmed');       // element has this text
await expect(locator).toHaveCount(3);                      // exactly three matches
await expect(page).toHaveURL(/\/orders\/\d+/);             // URL matches the pattern
await expect(page).toHaveScreenshot('dash.png');           // page matches a stored screenshot
expect.soft(locator).toHaveText('X');       // collects, doesn't stop
await expect.poll(async () => n()).toBeLessThan(5);        // keep calling n() until the result is below 5
```

**Try it:** assert that a list has the number of items you expect.

</div>

<div class="cheat-card">

#### 7. Fixtures {#fixtures}

**In short:** fixtures hand your tests ready-made objects, using dependency
injection.

```ts
export const test = base.extend<{ loginPage: LoginPage }>({   // add custom fixtures to the base test
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));                           // give the test a LoginPage
  },
  authedPage: async ({ browser }, use) => {
    const ctx = await browser.newContext({ storageState: 'auth/user.json' });   // a context that is already logged in
    await use(await ctx.newPage());                           // give the test a page from that context
    await ctx.close();                                        // clean up after the test
  },
});
```

Built-ins: `page`, `context`, `browser`, `request`.

**Try it:** list which built-in fixture gives you an API client. (Answer:
`request`.)

</div>

<div class="cheat-card">

#### 8. Network mocking {#mocking}

**In short:** `page.route` lets you fake, block, or fail network calls.

```ts
await page.route('**/api/orders', route =>                                 // intercept this URL
  route.fulfill({ status: 200, body: JSON.stringify([{ id: 1 }]) })        // reply with a fake response
);
await page.route('**/*.{png,jpg}', r => r.abort());       // block assets
await page.route('**/api/payment', r => r.abort('failed')); // sim. failure
```

**Try it:** mock `/api/orders` to return an empty list and check the page's
empty state.

</div>

<div class="cheat-card">

#### 9. Common mistakes {#gotchas}

**In short:** most flaky Playwright tests come from a few habits.

| Mistake | Fix |
|---|---|
| Hard sleeps such as `page.waitForTimeout(3000)` | Rely on auto-waiting or wait for a URL, element, or response |
| Using CSS/XPath first | Prefer `getByRole`/`getByLabel` |
| Tests that share UI-chain state | Keep tests independent |
| Logging in through the UI in every test | Reuse a session (see [Auth: reuse a session](#auth)) |

**Try it:** search your tests for `waitForTimeout` and replace one.

</div>

</div>

## Part 3 — Advanced {#part-3}

<div class="cheat-sheet cheat-sheet--sdet cheat-sheet--stack">

<div class="cheat-card">

#### 10. Auth: reuse a session {#auth}

**In short:** log in once, save the session, and reuse it in every test.

```ts
// once, in setup
await page.context().storageState({ path: 'auth/user.json' });   // save cookies and storage to a file
```

```ts
// playwright.config.ts
use: { storageState: 'auth/user.json' }                          // start every test with that session
```

This avoids re-running UI login for every test.

**Try it:** save a session once and open a logged-in page without the login form.

</div>

<div class="cheat-card">

#### 11. Real-world UI {#real-world-ui}

**In short:** frames, popups, uploads, and dialogs each have a dedicated call.

```ts
page.frameLocator('#payment-iframe').getByLabel('Card');        // reach inside an iframe
const [popup] = await Promise.all([                              // start listening, then click
  page.waitForEvent('popup'),                                    // wait for the new window
  page.getByRole('link', { name: 'Open' }).click(),              // the click that opens it
]);
await page.getByLabel('Upload').setInputFiles('f.pdf');          // attach a file to an upload field
page.on('dialog', d => d.accept());                              // accept any browser dialog
```

**Try it:** open a link in a new window and read the popup's title.

</div>

<div class="cheat-card">

#### 12. Debugging toolkit {#debugging}

**In short:** Playwright ships several tools for seeing what a test did.

| Tool | Command |
|---|---|
| UI Mode | `--ui` |
| Trace Viewer | `show-trace trace.zip` |
| Codegen | `codegen example.com` |
| Debug mode | `--debug` |
| Inline pause | `page.pause()` |

**Try it:** run one test with `--ui` and step through it.

</div>

<div class="cheat-card">

#### 13. CI {#ci}

**In short:** install browsers with their system dependencies, and split tests
across machines with sharding.

```bash
npx playwright install --with-deps      # browsers plus system dependencies
npx playwright test --shard=1/4         # run the first of four shards
npx playwright show-trace trace.zip     # open a trace from a failed run
```

`forbidOnly: !!process.env.CI` blocks a stray `.only` from shipping.

**Try it:** run `--shard=1/4` locally and see how many tests it picks.

</div>

<div class="cheat-card">

#### 14. Rules of thumb {#rules}

**In short:** a short checklist for a healthy suite.

- Prefer `getByRole`/`getByLabel` over CSS/XPath.
- No hard sleeps, ever.
- One assertion concept per test.
- Tests independent — no shared UI-chain state.
- Tag tests (`@smoke`) and wire to CI via `--grep`.

**Try it:** check one of your tests against each rule.

</div>

</div>
