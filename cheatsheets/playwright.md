---
title: "Playwright Cheat Sheet"
description: "A beginner-to-advanced reference for Playwright — install, anatomy of a test, locators, waiting, assertions, fixtures, mocking, auth, debugging, and CI."
sidebar_position: 2
level: intermediate
tags: [playwright, sdet, test-automation, e2e, cheat-sheet]
hide_table_of_contents: true
image: /img/social/playwright.png
sync: local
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
[Locators — priority order](#locators) ·
[Actions: click, type, choose](#actions) ·
[Running tests from the command line](#running) ·
[Recording tests with codegen](#codegen) ·
[Reports, screenshots & traces](#reports)

**[Part 2 — Core](#part-2)**:
[Waiting](#waiting) ·
[Assertions](#assertions) ·
[Fixtures](#fixtures) ·
[Page objects](#pom) ·
[Hooks, tags & annotations](#tags) ·
[Data-driven tests](#data-driven) ·
[Network mocking](#mocking) ·
[API testing with `request`](#api) ·
[Common mistakes](#gotchas)

**[Part 3 — Advanced](#part-3)**:
[Auth: reuse a session](#auth) ·
[Real-world UI](#real-world-ui) ·
[Parallelism, retries & sharding](#parallel) ·
[Visual comparisons](#visual) ·
[Emulation: devices, locale, time](#emulation) ·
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

<div class="cheat-card">

#### 5. Actions: click, type, choose {#actions}

**In short:** every user action is a method on a locator, and each one waits
for the element to be ready first.

```ts
const form = page.getByRole('form', { name: 'Sign up' });     // narrow everything to one form

await form.getByLabel('Email').fill('ada@site.com');          // replace the field's value
await page.getByLabel('Search').pressSequentially('play');    // type key by key (for type-ahead boxes)
await page.getByLabel('Search').press('Enter');               // press a single key
await form.getByLabel('I agree').check();                     // tick a checkbox (uncheck() to clear)
await form.getByLabel('Country').selectOption('India');       // pick from a <select> by label or value
await form.getByRole('button', { name: 'Help' }).hover();     // move the mouse over it
await page.getByText('Item 1').dragTo(page.getByText('Done'));   // drag and drop
await page.getByRole('row').first().click({ button: 'right' });  // right-click
```

`fill()` is right for almost every text box. Use `pressSequentially()` only
when the page reacts to each key press.

**Try it:** fill a login form, tick "Remember me", and press Enter instead of
clicking the button.

</div>

<div class="cheat-card">

#### 6. Running tests from the command line {#running}

**In short:** `npx playwright test` runs everything; flags pick which tests,
which browser, and how you watch them.

```bash
npx playwright test                         # every test, every project, headless
npx playwright test tests/login.spec.ts     # one file
npx playwright test -g "valid creds"        # only tests whose title matches
npx playwright test --project=firefox       # one browser project from the config
npx playwright test --headed                # show the browser window
npx playwright test --ui                    # UI mode: pick, watch and re-run tests
npx playwright test --last-failed           # re-run only what failed last time
npx playwright test --repeat-each=10 -x     # hunt a flaky test: 10 runs, stop at first failure
```

In code, `test.only(...)` runs just that test while you work on it. CI should
block it (see [CI](#ci)).

**Try it:** run a single test by its title in headed mode, then the same test
in UI mode.

</div>

<div class="cheat-card">

#### 7. Recording tests with codegen {#codegen}

**In short:** codegen opens a browser, watches what you click, and writes the
test code, with the recommended locators, as you go.

```bash
npx playwright codegen https://demo.playwright.dev/todomvc   # record against a page
npx playwright codegen --device="iPhone 13" example.com       # record on an emulated phone
npx playwright codegen --save-storage=auth.json example.com   # log in by hand, save the session
```

Treat the recording as a **first draft**: rename things, move repeated steps
into a [page object](#pom), and replace recorded waits with real
[assertions](#assertions).

**Try it:** record adding two items to the TodoMVC demo, then add one
`expect` that checks the item count.

</div>

<div class="cheat-card">

#### 8. Reports, screenshots & traces {#reports}

**In short:** the HTML report shows every run; traces, screenshots and videos
show what happened when a test failed.

```ts
// playwright.config.ts
export default defineConfig({
  reporter: [['list'], ['html', { open: 'never' }]],   // console output + an HTML report
  use: {
    trace: 'on-first-retry',            // full trace (DOM, network, console) when retried
    screenshot: 'only-on-failure',      // picture of the page when a test fails
    video: 'retain-on-failure',         // keep the video only for failed tests
  },
});
```

```bash
npx playwright show-report              # open the last HTML report
npx playwright show-trace trace.zip     # step through a trace, action by action
```

**Try it:** make a test fail on purpose, open the report, and find the
screenshot of the failing step.

</div>

</div>

## Part 2 — Core {#part-2}

<div class="cheat-sheet cheat-sheet--sdet cheat-sheet--stack">

<div class="cheat-card">

#### 9. Waiting {#waiting}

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

#### 10. Assertions {#assertions}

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

#### 11. Fixtures {#fixtures}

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

#### 12. Page objects {#pom}

**In short:** a page object is a class that holds one page's locators and
actions, so tests read like steps and a UI change is fixed in one place.

```ts
// pages/LoginPage.ts
import { type Page, type Locator } from '@playwright/test';

export class LoginPage {
  readonly username: Locator;
  readonly password: Locator;
  readonly submit: Locator;

  constructor(private readonly page: Page) {
    this.username = page.getByLabel('Username');           // locators defined once
    this.password = page.getByLabel('Password');
    this.submit = page.getByRole('button', { name: 'Sign in' });
  }

  async goto() { await this.page.goto('/login'); }

  async login(user: string, pass: string) {                 // an action, not a test
    await this.username.fill(user);
    await this.password.fill(pass);
    await this.submit.click();
  }
}
```

```ts
// in a test
const login = new LoginPage(page);
await login.goto();
await login.login('ada', 'secret');
await expect(page).toHaveURL(/dashboard/);   // assertions stay in the test
```

Keep assertions in tests, not in page objects. Hand page objects to tests
through a [fixture](#fixtures) so no test has to build them.

**Try it:** move the steps of your login test into a `LoginPage` class.

</div>

<div class="cheat-card">

#### 13. Hooks, tags & annotations {#tags}

**In short:** hooks run setup and cleanup, tags group tests you want to run
together, and annotations mark tests to skip or treat specially.

```ts
test.beforeEach(async ({ page }) => { await page.goto('/'); });   // before every test in the file/group
test.afterAll(async () => { /* close shared resources */ });       // once, after the last test

test('checkout works', { tag: '@smoke' }, async ({ page }) => {    // a tagged test
  // ...
});

test('export to PDF', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'PDF export not supported on Safari');   // skip with a reason
  test.slow();                                                       // triple the timeout
});

test.fixme('discount rounding', async () => {});   // known broken: skipped and listed in the report
```

```bash
npx playwright test --grep @smoke             # only smoke tests
npx playwright test --grep-invert @slow       # everything except slow ones
```

**Try it:** tag your two most important tests `@smoke` and run only those.

</div>

<div class="cheat-card">

#### 14. Data-driven tests {#data-driven}

**In short:** loop over a list of cases to create one test per case. Each
gets its own name, its own result and its own retry.

```ts
const cases = [
  { user: 'standard_user',   ok: true  },
  { user: 'locked_out_user', ok: false },
  { user: '',                ok: false },
];

for (const { user, ok } of cases) {
  test(`login as "${user || 'empty'}" ${ok ? 'succeeds' : 'is rejected'}`, async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Username').fill(user);
    await page.getByLabel('Password').fill('secret_sauce');
    await page.getByRole('button', { name: 'Login' }).click();
    if (ok) await expect(page).toHaveURL(/inventory/);           // happy path
    else await expect(page.getByRole('alert')).toBeVisible();    // error message shown
  });
}
```

Test titles must be unique, so put the case in the title. Larger data sets can
come from a JSON file you `import`.

**Try it:** add a case for a wrong password and give it a clear title.

</div>

<div class="cheat-card">

#### 15. Network mocking {#mocking}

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

#### 16. API testing with `request` {#api}

**In short:** the built-in `request` fixture sends HTTP calls without a
browser. Use it to test APIs directly, or to set up data fast before a UI
test.

```ts
test('create and read a todo', async ({ request }) => {
  const created = await request.post('/api/todos', {      // baseURL from the config
    data: { title: 'Buy milk' },                           // sent as JSON
  });
  await expect(created).toBeOK();                          // status is 2xx
  const todo = await created.json();
  expect(todo).toMatchObject({ title: 'Buy milk', done: false });

  const read = await request.get(`/api/todos/${todo.id}`);
  expect(read.status()).toBe(200);
});
```

```ts
// playwright.config.ts
use: { baseURL: 'https://api.example.com', extraHTTPHeaders: { Authorization: `Bearer ${process.env.API_TOKEN}` } }
```

Seeding data through the API and then checking it in the UI is much faster
than clicking through set-up screens.

**Try it:** create an item through the API, then open the page and assert it
is listed.

</div>

<div class="cheat-card">

#### 17. Common mistakes {#gotchas}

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

#### 18. Auth: reuse a session {#auth}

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

#### 19. Real-world UI {#real-world-ui}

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

#### 20. Parallelism, retries & sharding {#parallel}

**In short:** tests run in parallel worker processes; retries catch flakiness
(and report it); sharding splits a big suite across machines.

```ts
// playwright.config.ts
export default defineConfig({
  fullyParallel: true,                         // run tests within a file in parallel too
  workers: process.env.CI ? 4 : undefined,     // fixed count in CI, auto locally
  retries: process.env.CI ? 2 : 0,             // retry in CI only
});
```

```ts
test.describe.configure({ mode: 'serial' });   // this group must run in order (use sparingly)
```

```bash
npx playwright test --shard=2/4                # this machine runs the 2nd quarter
```

A test that fails and then passes on retry is marked **flaky** in the report.
That is a bug to fix, not a pass to ignore.

**Try it:** run your suite with `--workers=1` and then with the default, and
compare the time.

</div>

<div class="cheat-card">

#### 21. Visual comparisons {#visual}

**In short:** `toHaveScreenshot` compares the page (or one element) with a
saved baseline image and fails when they differ.

```ts
await expect(page).toHaveScreenshot('home.png', {
  mask: [page.getByTestId('live-clock')],    // hide parts that change every run
  maxDiffPixelRatio: 0.01,                   // allow up to 1% of pixels to differ
});
await expect(page.getByRole('navigation')).toHaveScreenshot();   // just one element
```

```bash
npx playwright test --update-snapshots       # accept the new look as the baseline
```

The first run has no baseline yet: it fails and saves one. Fonts and
rendering differ between operating systems, so create and check baselines in
the same environment as CI (for example, the same Docker image).

**Try it:** screenshot one stable component, change its CSS colour, and watch
the test fail with a diff image.

</div>

<div class="cheat-card">

#### 22. Emulation: devices, locale, time {#emulation}

**In short:** a test can pretend to be a phone, a different country, dark
mode, or a fixed moment in time, with no real device needed.

```ts
// playwright.config.ts: one project per target
projects: [
  { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
  { name: 'mobile',  use: { ...devices['iPhone 13'] } },        // viewport, touch, user agent
],
```

```ts
test.use({ locale: 'de-DE', timezoneId: 'Europe/Berlin', colorScheme: 'dark' });   // for this file

test('shows the sale banner on Black Friday', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2025-11-28T10:00:00'));   // freeze "now"
  await page.goto('/');
  await expect(page.getByText('Black Friday')).toBeVisible();
});
```

Emulation is quick and catches layout and logic bugs. It is not a real
device, so keep a small real-device check for the few flows that matter most.

**Try it:** run one test in the `mobile` project and check the menu becomes a
hamburger button.

</div>

<div class="cheat-card">

#### 23. Debugging toolkit {#debugging}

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

#### 24. CI {#ci}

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

#### 25. Rules of thumb {#rules}

**In short:** a short checklist for a healthy suite.

- Prefer `getByRole`/`getByLabel` over CSS/XPath.
- No hard sleeps, ever.
- One assertion concept per test.
- Tests independent — no shared UI-chain state.
- Tag tests (`@smoke`) and wire to CI via `--grep`.

**Try it:** check one of your tests against each rule.

For architecture, framework design, and interview Q&A, see the [complete guide](/docs/sdet-skills/playwright/playwright-guide).

</div>

</div>
