// @ts-check
import {test as base, expect} from '@playwright/test';

/**
 * `page` that:
 *  - blocks every non-localhost request (ads, analytics, CDNs), so tests are
 *    deterministic and never hit AdSense with fake traffic;
 *  - pre-records a consent choice, so the banner doesn't cover the page
 *    (the consent spec opts out with `test.use({consent: null})`);
 *  - collects uncaught page errors, asserted empty after each test.
 */
export const test = base.extend({
  consent: ['rejected', {option: true}],
  page: async ({page, consent}, use) => {
    await page.route('**/*', (route) => {
      const url = new URL(route.request().url());
      return url.hostname === 'localhost' ? route.continue() : route.abort();
    });
    if (consent) {
      await page.addInitScript((value) => {
        try {
          localStorage.setItem('site:ad-consent', value);
        } catch (e) {}
      }, consent);
    }
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await use(page);
    expect(errors, 'uncaught errors in the page').toEqual([]);
  },
});

export {expect};
