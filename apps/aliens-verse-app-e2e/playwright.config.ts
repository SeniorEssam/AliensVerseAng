import { defineConfig, devices } from '@playwright/test';
import { nxE2EPreset } from '@nx/playwright/preset';
import { workspaceRoot } from '@nx/devkit';

const portalBaseURL = process.env['PORTAL_BASE_URL'] || process.env['BASE_URL'] || 'http://localhost:4200';
const superAdminBaseURL = process.env['SUPER_ADMIN_BASE_URL'] || 'http://localhost:4300';

/**
 * ESS-10 Playwright E2E Configuration (8GB RAM Windows OOM-Safe):
 * - workers: 1, fullyParallel: false (prevents RAM spikes & single-session login collisions)
 * - Headless Chromium only locally (full matrix reserved for CI)
 * - reuseExistingServer: true
 * - Selectors strictly use data-testid & ARIA roles (ESS-13 redesign proof)
 */
export default defineConfig({
  ...nxE2EPreset(__filename, { testDir: './src' }),
  workers: 1,
  fullyParallel: false,
  retries: process.env['CI'] ? 2 : 0,
  timeout: 45_000,
  expect: {
    timeout: 10_000,
  },
  use: {
    baseURL: portalBaseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    ignoreHTTPSErrors: true,
    launchOptions: {
      args: ['--disable-dev-shm-usage'],
    },
  },
  webServer: process.env['SKIP_WEBSERVER']
    ? undefined
    : {
        command: 'npx nx run aliens-verse-app:serve --port 4200',
        url: portalBaseURL,
        reuseExistingServer: true,
        timeout: 120_000,
        cwd: workspaceRoot,
      },
  projects: [
    {
      name: 'chromium',
      testMatch: /.*portal.*\.spec\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        baseURL: portalBaseURL,
      },
    },
    {
      name: 'super-admin',
      testMatch: /.*super-admin.*\.spec\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        baseURL: superAdminBaseURL,
      },
    },
  ],
});
