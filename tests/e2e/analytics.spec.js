// @ts-check
import {test, expect} from './fixtures.js';
import {GA4_ID} from '../../src/data/site.js';

/**
 * GA4 must never load without consent. (External requests are aborted by the
 * fixture, but `request` events still fire, so we can see what was attempted.)
 */
const GA_HOSTS = /googletagmanager\.com|google-analytics\.com|analytics\.google\.com/;
const GA4_ON = /^G-[A-Z0-9]{4,}$/.test(GA4_ID);

function recordGaRequests(page) {
  const hits = [];
  page.on('request', (r) => {
    if (GA_HOSTS.test(r.url())) hits.push(r.url());
  });
  return hits;
}

test.describe('analytics consent', () => {
  test('rejected consent: no GA request across navigation', async ({page}) => {
    const hits = recordGaRequests(page);
    await page.goto('/cheatsheets/playwright');
    await page.locator('article a[href="/docs/sdet-skills/playwright/playwright-guide"]').first().click();
    await expect(page).toHaveURL(/playwright-guide$/);
    await page.mouse.wheel(0, 100000);
    await page.waitForTimeout(300);
    expect(hits).toEqual([]);
  });

  test.describe('no choice yet', () => {
    test.use({consent: null});

    test('no GA request before accepting; GA loads after accept only when GA4_ID is set', async ({page}) => {
      const hits = recordGaRequests(page);
      await page.goto('/docs/intro');
      await page.waitForTimeout(300);
      expect(hits, 'GA requested before consent').toEqual([]);

      await page.getByRole('button', {name: 'Accept'}).click();
      if (GA4_ON) {
        await expect.poll(() => hits.some((u) => u.includes(`gtag/js?id=${GA4_ID}`))).toBe(true);
      } else {
        await page.waitForTimeout(300);
        expect(hits, 'GA requested while GA4_ID is empty').toEqual([]);
      }
    });
  });
});
