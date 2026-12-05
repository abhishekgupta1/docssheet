// @ts-check
import {defineConfig, devices} from '@playwright/test';

/**
 * Smoke tests against the production build served locally.
 * Run `npm run build` first, then `npm run test:e2e`.
 * External requests (AdSense, analytics, fonts) are blocked in the tests so
 * results don't depend on third parties — see tests/e2e/fixtures.js.
 */
const PORT = 3100;

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', {open: 'never'}]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [
    {name: 'desktop', use: {...devices['Desktop Chrome']}, grepInvert: /@mobile/},
    {name: 'mobile', use: {...devices['Pixel 7']}, grep: /@mobile/},
  ],
  webServer: {
    command: `npx docusaurus serve --port ${PORT} --no-open`,
    url: `http://localhost:${PORT}/docs/intro`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
