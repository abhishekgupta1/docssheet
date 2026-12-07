// @ts-check
import AxeBuilder from '@axe-core/playwright';
import {test, expect} from './fixtures.js';

const GUIDE = '/docs/sdet-skills/playwright/playwright-guide';
const SHEET = '/cheatsheets/playwright';
const LEARN = ['/library', '/roadmap', '/skills', '/dashboard', '/start'];
const LEGAL = ['/about', '/contact', '/privacy', '/terms', '/cookie-policy', '/disclaimer'];

test.describe('navigation', () => {
  test('root redirects to the docs intro', async ({page}) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/docs\/intro$/);
    await expect(page.locator('article h1')).toBeVisible();
  });

  test('navbar keeps Docs / Cheat Sheets / Explore', async ({page}) => {
    await page.goto('/docs/intro');
    const nav = page.locator('nav.navbar');
    await expect(nav.getByRole('link', {name: 'Docs', exact: true})).toBeVisible();
    await expect(nav.getByRole('link', {name: 'Cheat Sheets'})).toBeVisible();
    await expect(nav.getByRole('button', {name: 'Explore'}).or(nav.getByRole('link', {name: 'Explore'}))).toBeVisible();

    await nav.getByRole('link', {name: 'Cheat Sheets'}).click();
    await expect(page).toHaveURL(/\/cheatsheets/);
    await expect(page.locator('article h1')).toBeVisible();
  });

  test('unknown route shows the 404 page', async ({page}) => {
    await page.goto('/this-page-does-not-exist');
    await expect(page.getByRole('heading', {name: /page not found/i})).toBeVisible();
  });
});

test.describe('content pages', () => {
  test('guide renders with sidebar, TOC, edit link and last-updated', async ({page}) => {
    await page.goto(GUIDE);
    await expect(page.locator('article h1')).toContainText('Playwright');
    await expect(page.locator('nav.theme-doc-sidebar-menu, .theme-doc-sidebar-menu').first()).toBeVisible();
    await expect(page.locator('.table-of-contents').first()).toBeVisible();
    await expect(page.getByRole('link', {name: /edit this page/i})).toHaveAttribute(
      'href',
      /github\.com\/abhishekgupta1\/docssheet\/edit\/main\//,
    );
    await expect(page.locator('.theme-last-updated')).toBeVisible();
  });

  test('cheat sheet renders and links to its full guide', async ({page}) => {
    await page.goto(SHEET);
    await expect(page.locator('article h1')).toBeVisible();
    await expect(page.locator(`article a[href="${GUIDE}"]`).first()).toBeVisible();
  });

  test('cheat sheet index has tiles', async ({page}) => {
    await page.goto('/cheatsheets');
    expect(await page.locator('article a[href^="/cheatsheets/"]').count()).toBeGreaterThan(20);
  });

  for (const path of LEARN) {
    test(`learn page ${path} renders`, async ({page}) => {
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.locator('main h1').first()).toBeVisible();
    });
  }

  for (const path of LEGAL) {
    test(`info page ${path} renders`, async ({page}) => {
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.locator('h1').first()).toBeVisible();
    });
  }
});

test.describe('search', () => {
  test('finds a guide by keyword', async ({page}) => {
    await page.goto('/docs/intro');
    const input = page.locator('input.navbar__search-input');
    await input.fill('playwright');
    // @easyops-cn/docusaurus-search-local renders results as role="option".
    const first = page.getByRole('option', {name: /playwright/i}).first();
    await expect(first).toBeVisible({timeout: 15_000});
    await first.click();
    await expect(page).not.toHaveURL(/\/docs\/intro$/);
    await expect(page.locator('article h1')).toBeVisible();
  });
});

test.describe('consent banner', () => {
  test.use({consent: null});

  test('shows on first visit, records Accept, stays dismissed', async ({page}) => {
    await page.goto('/docs/intro');
    const banner = page.getByRole('dialog', {name: 'Cookie consent'});
    await expect(banner).toBeVisible();
    await banner.getByRole('button', {name: 'Accept'}).click();
    await expect(banner).toBeHidden();
    expect(await page.evaluate(() => localStorage.getItem('site:ad-consent'))).toBe('accepted');
    await page.reload();
    await expect(page.locator('article h1')).toBeVisible();
    await expect(banner).toBeHidden();
  });

  test('records Reject', async ({page}) => {
    await page.goto('/docs/intro');
    const banner = page.getByRole('dialog', {name: 'Cookie consent'});
    await banner.getByRole('button', {name: /reject/i}).click();
    await expect(banner).toBeHidden();
    expect(await page.evaluate(() => localStorage.getItem('site:ad-consent'))).toBe('rejected');
  });
});

test.describe('accessibility', () => {
  for (const path of ['/docs/intro', GUIDE, SHEET, '/cheatsheets', '/library']) {
    test(`no critical axe violations on ${path}`, async ({page}) => {
      await page.goto(path);
      await expect(page.locator('h1').first()).toBeVisible();
      const {violations} = await new AxeBuilder({page}).analyze();
      const critical = violations
        .filter((v) => v.impact === 'critical')
        .map((v) => `${v.id}: ${v.help} (${v.nodes.length} nodes)`);
      expect(critical).toEqual([]);
    });
  }
});

test.describe('mobile @mobile', () => {
  test('menu opens and navigates @mobile', async ({page}) => {
    // A non-doc page, so the drawer opens on the main menu (on doc pages it
    // opens on the doc sidebar with a "Back to main menu" link).
    await page.goto('/library');
    await page.getByRole('button', {name: /toggle navigation bar/i}).click();
    const sidebar = page.locator('.navbar-sidebar');
    await expect(sidebar).toBeVisible();
    await sidebar.getByRole('link', {name: 'Cheat Sheets'}).first().click();
    await expect(page).toHaveURL(/\/cheatsheets/);
  });

  test('guide has no horizontal page overflow @mobile', async ({page}) => {
    await page.goto(GUIDE);
    await expect(page.locator('article h1')).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });
});
