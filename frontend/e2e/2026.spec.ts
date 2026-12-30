import { expect, test } from '@playwright/test';

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the year reads as a normal page', async ({ page }) => {
    await page.goto('/2026');
    await expect(page).toHaveTitle('2026 | Steven Glab');
    await expect(page.locator('[data-id="before-3"]')).toBeVisible();
    await expect(page.locator('[data-id="closing"]')).toBeVisible();
    await expect(page.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute(
      'href',
      'https://www.linkedin.com/in/stevenglab/'
    );
  });
});

test('2026 styles stay off the homepage', async ({ page }) => {
  await page.goto('/');
  const leaked = await page.evaluate(() =>
    [...document.styleSheets]
      .filter((sheet) => !sheet.href || sheet.href.startsWith(location.origin))
      .flatMap((sheet) => [...sheet.cssRules])
      .some((rule) => rule.cssText.includes('.moment'))
  );
  expect(leaked).toBe(false);
});
