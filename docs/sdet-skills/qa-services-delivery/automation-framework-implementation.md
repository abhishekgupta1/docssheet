---
title: "Test Automation Framework Implementation"
description: "Build a production-style test automation framework step by step — three layers, page objects, API clients, fixtures, test data builders, tags, CI with sharding, reporting, flaky-test control and maintenance — with working Playwright + TypeScript code."
sidebar_position: 4
level: intermediate
tags: [qa, test-automation, framework, playwright, typescript, ci-cd]
---

# Test Automation Framework Implementation

This page builds a real automation framework — the thing a QA company
delivers when it sells **test automation**. It uses Playwright with
TypeScript, but the design (three layers, fixtures, data builders, tags, CI)
is the same in Selenium + Java, WebdriverIO or Cypress.

:::tip How to use this page

Build it as you read. Every code block starts with its file path, and the
whole project was run end to end: **UI, API, contract and accessibility tests
pass on Chromium, Firefox and mobile Safari (WebKit) against two free practice sites**
([Sauce Demo](https://www.saucedemo.com) for the UI and
[Restful Booker](https://restful-booker.herokuapp.com) for the API).
New to Playwright? Skim the [Playwright cheat sheet](/cheatsheets/playwright) first.

:::

<LevelBadge level="intermediate" />

<TenMinute minutes={10}>

1. Look at the three-layer diagram and the folder layout
2. Read one page object and one test to see how they connect
3. Read the fixtures file — it is the glue
4. Read the CI workflow to see how the suite runs on every pull request

</TenMinute>

<KeyTakeaways title="After this page you can">

- Explain the three layers of a maintainable framework and why they exist
- Build page objects, API clients, fixtures and test data builders
- Tag tests into smoke/regression tiers and run them in CI with sharding
- Keep a suite fast and trustworthy: retries, traces, flaky-test rules, reviews

</KeyTakeaways>

---

## Contents {#contents}

- [1. What a framework is (and is not)](#what-is-a-framework)
- [2. The three-layer architecture](#architecture)
- [3. Project set-up](#setup)
- [4. Core layer: config and environments](#core-layer)
- [5. Domain layer: page objects](#page-objects)
- [6. Domain layer: API clients](#api-clients)
- [7. Test data builders](#test-data)
- [8. Fixtures: the glue](#fixtures)
- [9. Test layer: writing the tests](#tests)
- [10. Contract and accessibility checks](#extra-checks)
- [11. Running, tagging and reporting](#running)
- [12. CI/CD pipeline](#ci)
- [13. Flaky tests and maintenance](#flaky)
- [14. The same design in other stacks](#other-stacks)
- [15. Delivery checklist](#delivery-checklist)
- [Words you'll meet](#glossary)

---

## 1. What a framework is (and is not) {#what-is-a-framework}

**In short:** a test framework is the code *around* your tests — structure,
helpers, config, data and reporting — so that tests stay short and a new
engineer can add one in minutes.

A framework is **not** the test runner. Playwright Test, JUnit, TestNG and
pytest are runners. The framework is what you build on top of them.

| Without a framework | With a framework |
|---|---|
| Selectors copied into every test | Each selector lives in one page object |
| URLs and passwords hard-coded | One config file, values from environment variables |
| Tests create data by hand, clash in parallel | Data builders create unique data per test |
| Failures show "timeout" and nothing else | Traces, screenshots, videos and logs attached |
| Everyone runs tests differently | One command, same in local and CI |

**Try it:** open any test suite you have access to. Count how many tests
contain a raw selector or URL. That count is roughly how many files break
when the UI changes.

---

## 2. The three-layer architecture {#architecture}

**In short:** tests say *what* the user does; the domain layer knows *how*
to do it on this app; the core layer knows *how* to talk to browsers, APIs
and config. Each layer only calls the one below it.

```text
┌───────────────────────────────────────────────────────────────┐
│ TEST LAYER        tests/ui, tests/api, tests/a11y               │  what: business scenarios, assertions
├───────────────────────────────────────────────────────────────┤
│ DOMAIN LAYER      src/pages, src/api, src/data                  │  how: page objects, API clients, test data
├───────────────────────────────────────────────────────────────┤
│ CORE LAYER        playwright.config.ts, src/config, src/fixtures│  plumbing: browsers, env, reporting, fixtures
└───────────────────────────────────────────────────────────────┘
```

When the login screen changes, only `LoginPage.ts` changes. When the
staging URL changes, only an environment variable changes. That is the whole
point of the layers.

### Folder layout

```text
qa-framework/
├── playwright.config.ts          # core: runner, browsers, reporters, retries
├── tsconfig.json
├── package.json
├── src/
│   ├── config/env.ts             # core: every environment value in one place
│   ├── fixtures/test.ts          # core: gives tests ready-made pages and clients
│   ├── pages/                    # domain: one class per screen
│   │   ├── LoginPage.ts
│   │   ├── InventoryPage.ts
│   │   └── CheckoutPage.ts
│   ├── api/BookingClient.ts      # domain: one class per API
│   └── data/                     # domain: test users and data builders
│       ├── users.ts
│       └── bookingBuilder.ts
├── tests/
│   ├── ui/checkout.spec.ts
│   ├── api/booking.spec.ts
│   ├── api/booking.contract.spec.ts
│   └── a11y/login.a11y.spec.ts
└── .github/workflows/tests.yml   # CI
```

---

## 3. Project set-up {#setup}

**In short:** one folder, three packages, one browser download — then
`npx playwright test` runs everything.

```bash
mkdir qa-framework && cd qa-framework
npm init -y
npm i -D @playwright/test @axe-core/playwright ajv typescript @types/node
npx playwright install              # downloads Chromium, Firefox and WebKit
```

```json title="tsconfig.json"
// tsconfig.json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "noEmit": true,
    "types": ["node"]
  }
}
```

`"types": ["node"]` lets TypeScript know about `process.env`. Without it,
`npx tsc` fails with *Cannot find name 'process'*.

**Try it:** run `npx tsc -p .` after each file you add. It type-checks the
whole framework in a second — the cheapest bug-finder you have.

---

## 4. Core layer: config and environments {#core-layer}

**In short:** the runner config decides browsers, retries, parallelism and
reports; `env.ts` is the only place that reads environment variables.

```ts title="playwright.config.ts"
// playwright.config.ts
import { defineConfig, devices } from '@playwright/test';
import { env } from './src/config/env';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,          // fail CI if someone left test.only
  retries: process.env.CI ? 2 : 0,       // retry only in CI, and report it as "flaky"
  workers: process.env.CI ? 4 : undefined,
  reporter: [['list'], ['html', { open: 'never' }], ['junit', { outputFile: 'results/junit.xml' }]],
  use: {
    baseURL: env.uiBaseUrl,
    trace: 'on-first-retry',             // full trace only when a test is retried
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    { name: 'api', testDir: './tests/api', use: { baseURL: env.apiBaseUrl } },
    { name: 'chromium', testIgnore: /api\//, use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', testIgnore: /api\//, use: { ...devices['Desktop Firefox'] } },
    { name: 'mobile-safari', testIgnore: /api\//, use: { ...devices['iPhone 15'] } },
  ],
});
```

What each setting buys you:

| Setting | Why |
|---|---|
| `fullyParallel` | Tests in the same file run in parallel too — faster, and it exposes tests that depend on each other |
| `forbidOnly` | A forgotten `test.only` would silently skip the rest of the suite in CI |
| `retries` in CI only | Locally you want to see a failure immediately; in CI a retry separates flaky from broken |
| `trace: 'on-first-retry'` | A trace is a full recording (DOM, network, console) — you only pay for it when something fails |
| `projects` | One suite, many targets: API, three browsers, a phone viewport |
| `junit` reporter | CI tools and test management tools can import the XML |

```ts title="src/config/env.ts"
// src/config/env.ts — one place for every environment-specific value
const required = (name: string, fallback?: string): string => {
  const value = process.env[name] ?? fallback;
  if (!value) throw new Error(`Missing environment variable ${name}`);
  return value;
};

export const env = {
  uiBaseUrl: required('UI_BASE_URL', 'https://www.saucedemo.com'),
  apiBaseUrl: required('API_BASE_URL', 'https://restful-booker.herokuapp.com'),
  apiUser: required('API_USER', 'admin'),           // demo credentials, public
  apiPassword: required('API_PASSWORD', 'password123'),
};
```

The fallbacks are public demo values. For a real client, give **no
fallback** for secrets, so a missing value fails loudly instead of testing
the wrong system. In CI, secrets come from the CI secret store (section 12).

---

## 5. Domain layer: page objects {#page-objects}

**In short:** a page object is a class for one screen; it holds that
screen's locators and actions, so tests read like user steps.

```ts title="src/pages/LoginPage.ts"
// src/pages/LoginPage.ts
import { type Page, type Locator, expect } from '@playwright/test';
import type { User } from '../data/users';

export class LoginPage {
  readonly username: Locator;
  readonly password: Locator;
  readonly loginButton: Locator;
  readonly error: Locator;

  constructor(private readonly page: Page) {
    this.username = page.getByPlaceholder('Username');
    this.password = page.getByPlaceholder('Password');
    this.loginButton = page.getByRole('button', { name: 'Login' });
    this.error = page.locator('[data-test="error"]');
  }

  async open() {
    await this.page.goto('/');
  }

  async loginAs(user: User) {
    await this.username.fill(user.username);
    await this.password.fill(user.password);
    await this.loginButton.click();
  }

  async expectError(text: string) {
    await expect(this.error).toContainText(text);
  }
}
```

Locator choices, in order of preference:

1. **Role + name** — `getByRole('button', { name: 'Login' })`. This is how
   users and screen readers find things, so it survives restyling.
2. **Label or placeholder** — `getByLabel`, `getByPlaceholder`.
3. **Test id** — `[data-test="error"]`. Stable, but ask developers to add them.
4. **CSS/XPath on structure** — last resort; breaks when layout changes.

```ts title="src/pages/InventoryPage.ts"
// src/pages/InventoryPage.ts
import { type Page, expect } from '@playwright/test';

export class InventoryPage {
  constructor(private readonly page: Page) {}

  async expectLoaded() {
    await expect(this.page.getByText('Products')).toBeVisible();
  }

  async addToCart(productName: string) {
    const card = this.page.locator('[data-test="inventory-item"]').filter({ hasText: productName });
    await card.getByRole('button', { name: 'Add to cart' }).click();
  }

  async openCart() {
    await this.page.locator('[data-test="shopping-cart-link"]').click();
  }
}
```

`filter({ hasText })` scopes the search to one product card, so the test
clicks *that* product's button, not the first "Add to cart" on the page.

```ts title="src/pages/CheckoutPage.ts"
// src/pages/CheckoutPage.ts — cart, customer details, overview and confirmation steps
import { type Page, expect } from '@playwright/test';

export class CheckoutPage {
  constructor(private readonly page: Page) {}

  async expectItemInCart(productName: string) {
    await expect(this.page.locator('[data-test="inventory-item-name"]')).toHaveText([productName]);
  }

  async checkout(customer: { firstName: string; lastName: string; postalCode: string }) {
    await this.page.getByRole('button', { name: 'Checkout' }).click();
    await this.page.getByPlaceholder('First Name').fill(customer.firstName);
    await this.page.getByPlaceholder('Last Name').fill(customer.lastName);
    await this.page.getByPlaceholder('Zip/Postal Code').fill(customer.postalCode);
    await this.page.getByRole('button', { name: 'Continue' }).click();
    await this.page.getByRole('button', { name: 'Finish' }).click();
  }

  async expectOrderComplete() {
    await expect(this.page.getByRole('heading', { name: 'Thank you for your order!' })).toBeVisible();
  }
}
```

Rules for good page objects:

- **Actions return nothing or the next page**, never raw locators to tests.
- **Assertions about the page** (like `expectOrderComplete`) may live here,
  so every test checks "order complete" the same way.
- **No test logic** — no `if`, no loops over test data. That belongs in tests.
- **Split big screens into components** (header, cart badge, product card).

**Try it:** add a `sortBy(option: string)` method to `InventoryPage` that
selects a value in the sort dropdown (`[data-test="product-sort-container"]`),
and a test that sorts by "Price (low to high)" and checks the first price is `$7.99`.

---

## 6. Domain layer: API clients {#api-clients}

**In short:** an API client wraps endpoints in named methods, so tests call
`create(booking)` instead of building URLs and headers by hand.

```ts title="src/api/BookingClient.ts"
// src/api/BookingClient.ts — the API layer: tests call methods, never raw URLs
import { type APIRequestContext, expect } from '@playwright/test';
import type { Booking } from '../data/bookingBuilder';

export class BookingClient {
  constructor(private readonly request: APIRequestContext) {}

  async token(username: string, password: string): Promise<string> {
    const res = await this.request.post('/auth', { data: { username, password } });
    expect(res.status()).toBe(200);
    return (await res.json()).token;
  }

  async create(booking: Booking): Promise<{ bookingid: number; booking: Booking }> {
    const res = await this.request.post('/booking', {
      data: booking,
      headers: { Accept: 'application/json' },
    });
    expect(res.status()).toBe(200);
    return res.json();
  }

  async get(id: number) {
    return this.request.get(`/booking/${id}`, { headers: { Accept: 'application/json' } });
  }

  async delete(id: number, token: string) {
    return this.request.delete(`/booking/${id}`, { headers: { Cookie: `token=${token}` } });
  }
}
```

API clients are useful even in UI suites: **create test data through the
API, then test only the part you care about through the UI.** It is many
times faster than clicking through set-up screens.

---

## 7. Test data builders {#test-data}

**In short:** a builder returns valid data with sensible defaults; each test
overrides only the fields it is about, and unique values stop parallel tests
from clashing.

```ts title="src/data/users.ts"
// src/data/users.ts — test users for the Sauce Demo practice site
export const users = {
  standard: { username: 'standard_user', password: 'secret_sauce' },
  locked: { username: 'locked_out_user', password: 'secret_sauce' },
} as const;

export type User = (typeof users)[keyof typeof users];
```

`as const` makes TypeScript treat the values as fixed, and `User` becomes
the type of any one entry.

```ts title="src/data/bookingBuilder.ts"
// src/data/bookingBuilder.ts — builds valid test data; override only what a test cares about
export type Booking = {
  firstname: string;
  lastname: string;
  totalprice: number;
  depositpaid: boolean;
  bookingdates: { checkin: string; checkout: string };
  additionalneeds?: string;
};

export function aBooking(overrides: Partial<Booking> = {}): Booking {
  const unique = Date.now().toString(36);          // unique name, so parallel runs don't clash
  return {
    firstname: `Test-${unique}`,
    lastname: 'Automation',
    totalprice: 150,
    depositpaid: true,
    bookingdates: { checkin: '2026-10-01', checkout: '2026-10-05' },
    additionalneeds: 'Breakfast',
    ...overrides,
  };
}
```

A test that checks price rules writes `aBooking({ totalprice: 0 })` — the
reader sees at once which field matters.

Test data strategy for client projects:

| Approach | Use when |
|---|---|
| **Builders + API set-up** (this page) | Default. Each test makes its own data |
| **Seeded database** | Many tests need the same large reference data (products, countries) |
| **Snapshot of production, masked** | Realistic volume for performance tests — mask personal data first |
| **Fixed shared accounts** | Only for read-only checks; shared writable data causes flaky tests |

---

## 8. Fixtures: the glue {#fixtures}

**In short:** fixtures create what a test needs and hand it in as a
parameter, so tests never write `new LoginPage(page)` themselves.

```ts title="src/fixtures/test.ts"
// src/fixtures/test.ts — tests import `test` from here, so pages and clients arrive ready-made
import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { BookingClient } from '../api/BookingClient';

type Fixtures = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  checkoutPage: CheckoutPage;
  bookingClient: BookingClient;
};

export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  inventoryPage: async ({ page }, use) => use(new InventoryPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),
  bookingClient: async ({ request }, use) => use(new BookingClient(request)),
});

export { expect } from '@playwright/test';
```

Fixtures are also where set-up and clean-up go. Code *before* `use(...)`
runs before the test; code *after* it runs after the test, even when the
test fails. For example, a fixture can create a user through the API, pass
it to the test, then delete it.

---

## 9. Test layer: writing the tests {#tests}

**In short:** tests read like the test case — arrange, act, assert — using
only fixtures, page objects and data builders.

```ts title="tests/ui/checkout.spec.ts"
// tests/ui/checkout.spec.ts
import { test } from '../../src/fixtures/test';
import { users } from '../../src/data/users';

test.describe('checkout', () => {
  test('standard user can buy one item @smoke', async ({ loginPage, inventoryPage, checkoutPage }) => {
    await loginPage.open();
    await loginPage.loginAs(users.standard);
    await inventoryPage.expectLoaded();

    await inventoryPage.addToCart('Sauce Labs Backpack');
    await inventoryPage.openCart();
    await checkoutPage.expectItemInCart('Sauce Labs Backpack');

    await checkoutPage.checkout({ firstName: 'Asha', lastName: 'Rao', postalCode: '560001' });
    await checkoutPage.expectOrderComplete();
  });

  test('locked-out user sees a clear error @regression', async ({ loginPage }) => {
    await loginPage.open();
    await loginPage.loginAs(users.locked);
    await loginPage.expectError('Sorry, this user has been locked out.');
  });
});
```

```ts title="tests/api/booking.spec.ts"
// tests/api/booking.spec.ts
import { test, expect } from '../../src/fixtures/test';
import { aBooking } from '../../src/data/bookingBuilder';
import { env } from '../../src/config/env';

test.describe('booking API', () => {
  test('create then read a booking @smoke', async ({ bookingClient }) => {
    const input = aBooking({ totalprice: 220 });
    const { bookingid, booking } = await bookingClient.create(input);

    expect(bookingid).toBeGreaterThan(0);
    expect(booking).toEqual(input);                     // the API stored exactly what we sent

    const res = await bookingClient.get(bookingid);
    expect(res.status()).toBe(200);
    expect(await res.json()).toMatchObject({ firstname: input.firstname, totalprice: 220 });
  });

  test('delete needs a token @regression', async ({ bookingClient }) => {
    const { bookingid } = await bookingClient.create(aBooking());

    const denied = await bookingClient.delete(bookingid, 'not-a-real-token');
    expect(denied.status()).toBe(403);                  // negative test: no valid token, no delete

    const token = await bookingClient.token(env.apiUser, env.apiPassword);
    const deleted = await bookingClient.delete(bookingid, token);
    expect(deleted.status()).toBe(201);                 // this API returns 201 on delete
    expect((await bookingClient.get(bookingid)).status()).toBe(404);
  });
});
```

Notice the second API test: it is a **negative test** (a wrong token must
be refused) followed by the positive path. Many real bugs hide in the
"should be refused" paths.

Good test rules:

- **One behaviour per test.** The name says what it proves.
- **Independent.** Any test can run alone, in any order, in parallel.
- **No sleeps.** Playwright's `expect` waits automatically; `waitForTimeout`
  is a flaky test waiting to happen.
- **Tags in the title** (`@smoke`, `@regression`) drive which tier runs where.

---

## 10. Contract and accessibility checks {#extra-checks}

**In short:** the same framework can check that API responses keep their
agreed shape, and scan pages for accessibility problems, at almost no extra cost.

```ts title="tests/api/booking.contract.spec.ts"
// tests/api/booking.contract.spec.ts — checks the *shape* of the response, not just the values
import { test, expect } from '../../src/fixtures/test';
import Ajv from 'ajv';
import { aBooking } from '../../src/data/bookingBuilder';

const bookingSchema = {
  type: 'object',
  required: ['firstname', 'lastname', 'totalprice', 'depositpaid', 'bookingdates'],
  properties: {
    firstname: { type: 'string' },
    lastname: { type: 'string' },
    totalprice: { type: 'number' },
    depositpaid: { type: 'boolean' },
    bookingdates: {
      type: 'object',
      required: ['checkin', 'checkout'],
      properties: { checkin: { type: 'string' }, checkout: { type: 'string' } },
    },
  },
};

test('GET /booking/:id matches the agreed schema @contract', async ({ bookingClient }) => {
  const { bookingid } = await bookingClient.create(aBooking());
  const body = await (await bookingClient.get(bookingid)).json();

  const validate = new Ajv().compile(bookingSchema);
  expect(validate(body), JSON.stringify(validate.errors)).toBe(true);
});
```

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

Automated accessibility tools find only part of the problems (see the
[accessibility page](./accessibility-testing.md)). Treat a pass as "no obvious
issues", not "accessible".

---

## 11. Running, tagging and reporting {#running}

**In short:** one command runs everything; `--grep` picks a tier,
`--project` picks a target, and the HTML report plus traces explain every failure.

```bash
npx playwright test                              # everything, all projects
npx playwright test --grep @smoke                # smoke tier only
npx playwright test --project=api                # API tests only
npx playwright test --project=chromium tests/ui  # one browser, one folder
npx playwright test --shard=1/2                  # first half (used in CI)
npx playwright show-report                       # open the HTML report
npx playwright show-trace test-results/<test-folder>/trace.zip   # step through a failure
```

Real output of `npx playwright test --grep @smoke` on this framework:

```text
Running 4 tests using 4 workers

  ✓  3 [chromium] › tests/ui/checkout.spec.ts:6:7 › checkout › standard user can buy one item @smoke (758ms)
  ✓  2 [api] › tests/api/booking.spec.ts:7:7 › booking API › create then read a booking @smoke (1.3s)
  ✓  1 [firefox] › tests/ui/checkout.spec.ts:6:7 › checkout › standard user can buy one item @smoke (1.1s)
  ✓  4 [mobile-safari] › tests/ui/checkout.spec.ts:6:7 › checkout › standard user can buy one item @smoke (2.9s)

  4 passed (10.0s)
```

Reporting for clients: the HTML report is for engineers. Managers want
trends — pass rate, run time and flaky count over time. Import the JUnit XML
into your test management tool, or use Allure or a CI dashboard.

---

## 12. CI/CD pipeline {#ci}

**In short:** CI runs the smoke tier on every pull request and the full
suite every night, splits the suite across machines, and keeps reports as artifacts.

```yaml title=".github/workflows/tests.yml"
# .github/workflows/tests.yml — smoke on every pull request, full regression every night
name: tests

on:
  pull_request:
  schedule:
    - cron: '0 1 * * *'          # 01:00 UTC nightly
  workflow_dispatch:

jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 30
    strategy:
      fail-fast: false
      matrix:
        shard: [1, 2]              # split the suite across 2 machines
    steps:
      - uses: actions/checkout@v5
      - uses: actions/setup-node@v5
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npx playwright install --with-deps
      - name: Run tests
        env:
          API_USER: ${{ secrets.API_USER }}
          API_PASSWORD: ${{ secrets.API_PASSWORD }}
          GREP: ${{ github.event_name == 'pull_request' && '@smoke' || '' }}
        run: npx playwright test --grep "$GREP" --shard=${{ matrix.shard }}/2
      - uses: actions/upload-artifact@v4
        if: ${{ !cancelled() }}
        with:
          name: report-${{ matrix.shard }}
          path: |
            playwright-report/
            results/
          retention-days: 14
```

How it works:

- On a **pull request**, `GREP` becomes `@smoke`, so only the fast tier runs.
- On the **nightly schedule**, `GREP` is empty, so everything runs.
- `--shard=1/2` and `2/2` run on two machines at the same time — halving the wait.
- Secrets come from **Settings → Secrets and variables → Actions**, never from the repo.
- `if: ${{ !cancelled() }}` uploads the report even when tests fail — that is
  exactly when you need it.

This workflow passes [actionlint](https://github.com/rhysd/actionlint), a
checker for GitHub Actions files. For Jenkins, GitLab CI or Azure Pipelines the
steps are the same: install, install browsers, run with a tag, publish report.

**Try it:** push the framework to a GitHub repo, add the workflow, and open
a pull request that changes one test title. Watch only the smoke tier run.

---

## 13. Flaky tests and maintenance {#flaky}

**In short:** a flaky test passes and fails on the same code; left alone it
teaches the team to ignore red builds, so treat flakiness as a bug with an owner.

### Common causes and fixes

| Cause | Fix |
|---|---|
| Fixed sleeps / racing the UI | Use web-first assertions (`await expect(locator).toBeVisible()`) |
| Shared test data | Builders with unique values; each test owns its data |
| Order dependence | `fullyParallel: true` exposes it; remove hidden set-up between tests |
| Unstable environment | Health-check the environment before the run; report env failures separately |
| Animations, third-party widgets | Disable animations in test mode; mock third parties at the network level (`page.route`) |
| Brittle selectors | Role/label locators or test ids (section 5) |

### Team rules that keep a suite healthy

1. **Quarantine, don't ignore.** Tag flaky tests `@quarantine`, exclude them
   from blocking runs, and open a ticket with an owner and a deadline.
2. **Track the flaky rate** — Playwright marks a test that passed on retry as *flaky* in the report.
3. **Review test code like product code** — same pull request rules.
4. **Delete tests** that no longer protect anything valuable.
5. **Budget maintenance** — a common planning assumption is a meaningful
   slice of automation time each sprint for upkeep; agree the number with the client.

---

## 14. The same design in other stacks {#other-stacks}

**In short:** the layers stay the same; only the names of the tools change.

| Layer / concern | Playwright + TS (this page) | Selenium + Java | WebdriverIO + TS | Appium (mobile) |
|---|---|---|---|---|
| Runner | Playwright Test | JUnit 5 / TestNG | Mocha / Jasmine via WDIO | JUnit/TestNG, pytest, WDIO |
| Page objects | Classes with `Locator`s | Classes with `By` / `WebElement` | Classes with `$()` getters | Screen objects with accessibility ids |
| API layer | `APIRequestContext` | REST Assured | `fetch`/axios | same as web |
| Fixtures / DI | `test.extend` | JUnit extensions, TestNG `@BeforeMethod`, or a DI container | WDIO hooks / services | runner hooks |
| Waits | Auto-waiting | `WebDriverWait` explicit waits | Auto-waiting on `$()` | Explicit waits |
| Parallel | Workers + shards | Surefire/TestNG parallel, Selenium Grid | `maxInstances` | Device farm |
| Reports | HTML, JUnit | Allure, ExtentReports | Allure, spec | Allure |

Deeper guides: [Playwright](/docs/sdet-skills/playwright/playwright-guide),
[Selenium](/docs/sdet-skills/selenium/selenium-guide),
[REST Assured](/docs/sdet-skills/rest-assured/rest-assured-guide),
[Appium](/docs/sdet-skills/appium/appium-guide),
[Robot Framework](/docs/sdet-skills/robot-framework/robot-framework-guide).

---

## 15. Delivery checklist {#delivery-checklist}

**In short:** when you hand a framework to a client, they should be able to
run it, read it and extend it without you.

- [ ] `README.md`: set-up in five commands or fewer, how to run each tier, how to add a test
- [ ] Runs the same locally and in CI with one command
- [ ] No secrets in the repo; all environment values in one config file
- [ ] Every screen/API used by tests has a page object/client; no raw selectors in tests
- [ ] Tests are independent and pass with parallel workers
- [ ] Smoke tier runs on every pull request in a few minutes
- [ ] Failures come with trace, screenshot and logs
- [ ] Flaky-test process agreed (quarantine tag, owner, deadline)
- [ ] Coverage matrix updated to show what is automated
- [ ] Handover session recorded; client engineers have added at least one test themselves

**Next:** [Automation consulting and strategy →](./automation-consulting-and-strategy.md)

---

## Words you'll meet {#glossary}

| Word | Meaning |
|---|---|
| **Fixture** | Something a test needs (a page, a client, a user), created and cleaned up for it. |
| **Page object** | A class that represents one screen and hides its selectors. |
| **Locator** | A way to find an element on the page. |
| **Shard** | One slice of the suite, run on its own machine. |
| **Trace** | A recording of a test run you can step through: DOM, network, console. |
| **Web-first assertion** | An assertion that waits and retries until the condition is true or a timeout passes. |
| **Contract test** | A check that an API's response keeps the agreed structure. |
| **Quarantine** | Taking a flaky test out of blocking runs while it is being fixed. |
