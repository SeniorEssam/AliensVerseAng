import { test, expect } from '@playwright/test';

/**
 * ESS-10 Super Admin E2E Suite (ESS-13-proof ARIA selectors).
 */
test.describe('Super AliensVerse Portal — Smoke & Auth Guard E2E', () => {
  test('unauthenticated access to Super Admin dashboard redirects to login/activation', async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.goto('/erp/dashboard');
    await expect(page).toHaveURL(/\/(login|activation)/);
    expect(consoleErrors).toEqual([]);
  });
});
