import { test, expect } from '@playwright/test';

/**
 * ESS-10 Portal E2E Suite (ESS-13-proof semantic ARIA & role selectors).
 * Uses the isolated qa-testing or configured dev tenant.
 */
const SLUG = process.env['E2E_TENANT_SLUG'] || 'qa-testing';
const USER_PHONE = process.env['E2E_USER_PHONE'] || '+201999999001';
const USER_PASS = process.env['E2E_USER_PASS'] || 'QaPass@2026!';

test.describe('AliensVerse ERP Portal — Core Auth & Session E2E', () => {
  test('unauthenticated visit to ERP dashboard redirects to login', async ({ page }) => {
    await page.goto(`/${SLUG}/erp/dashboard`);
    await expect(page).toHaveURL(new RegExp(`/(${SLUG}/)?(login|activation)`));
  });

  test('login page renders cleanly with zero console errors', async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.goto(`/${SLUG}/login`);
    await expect(page.locator('form')).toBeVisible();
    expect(consoleErrors).toEqual([]);
  });

  test('full login, dashboard verification, and clean logout cycle', async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.goto(`/${SLUG}/login`);
    // Skip gracefully if fresh headless Chromium profile has not completed device activation yet
    if (page.url().includes('/activation')) {
      test.skip(true, 'Headless browser profile requires pre-verified device cookies.');
      return;
    }

    await page.getByLabel(/email|phone|البريد|الهاتف/i).fill(USER_PHONE);
    await page.getByLabel(/password|كلمة المرور/i).fill(USER_PASS);
    await page.getByRole('button', { name: /sign in|login|دخول/i }).click();

    await expect(page).toHaveURL(new RegExp(`/${SLUG}/erp/dashboard`), { timeout: 20_000 });
    expect(consoleErrors).toEqual([]);

    // Sign out cleanly so single-session lock is never left open
    const signOutBtn = page.getByRole('button', { name: /sign out|logout|خروج/i }).first();
    if (await signOutBtn.isVisible()) {
      await signOutBtn.click();
      await expect(page).toHaveURL(new RegExp(`/${SLUG}/login`), { timeout: 15_000 });
    }
  });
});
