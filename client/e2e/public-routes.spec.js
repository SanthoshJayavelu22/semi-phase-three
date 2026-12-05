import { test, expect } from '@playwright/test';

test.describe('Public & Student Routes E2E', () => {
  test('Institute landing page loads Apply for CCTEM', async ({ page }) => {
    await page.goto('/academics/institute');
    await expect(page.getByText('Apply for CCTEM')).toBeVisible();
    await expect(page.getByText('New institution application')).toBeVisible();
    await expect(page.getByText('Existing institution')).toBeVisible();
  });

  test('Institute login, register, and forgot-password navigation works', async ({ page }) => {
    await page.goto('/academics/institute');
    await page.getByRole('button', { name: /Login to Portal/i }).click();
    await expect(page).toHaveURL(/\/academics\/institute\/login/);
    await expect(page.getByText('Institutional Login Portal')).toBeVisible();

    await page.getByRole('button', { name: /Forgot passcode/i }).click();
    await expect(page).toHaveURL(/\/academics\/institute\/forgot-password/);
    await expect(page.getByText('Forgot Passcode?')).toBeVisible();

    await page.getByRole('button', { name: /Back to Login/i }).click();
    await page.getByRole('button', { name: /Register here/i }).click();
    await expect(page).toHaveURL(/\/academics\/institute\/register/);
    await expect(page.getByText('Create Institutional Account')).toBeVisible();
  });

  test('Academy login page renders', async ({ page }) => {
    await page.goto('/academics/academy/login');
    await expect(page.getByText('Academics Board')).toBeVisible();
  });

  test('Student public results page renders search form', async ({ page }) => {
    await page.goto('/academics/results');
    await expect(page.getByText('EXAMINATION RESULTS')).toBeVisible();
    await expect(page.getByLabel(/Student Enrollment ID/i)).toBeVisible();
  });

  test('Mobile viewport has no horizontal overflow on public routes', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    for (const route of ['/academics/institute', '/academics/institute/login', '/academics/institute/register', '/academics/results']) {
      await page.goto(route);
      const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      expect(hasOverflow).toBe(false);
    }
  });
});
