import { expect, test } from '@playwright/test';

test('homepage keeps its sections, links and scripts', async ({ page, request }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('sbtl | steven glab');
  for (const id of ['home', 'about', 'projects', 'contact']) {
    await expect(page.locator(`section#${id}`)).toHaveCount(1);
  }
  await expect(page.locator('.projects-swiper .swiper-slide').first()).toBeAttached();
  await expect(page.locator('script[data-domain="sbtl.dev"]')).toHaveCount(1);
  expect((await request.get('/steven-glab-resume-2026.pdf')).status()).toBe(200);
});

test('homepage nav still scrolls to its sections', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await page.locator('.nav-links a', { hasText: 'About' }).click();
  await expect(async () => {
    const top = await page
      .locator('#about')
      .evaluate((el) => el.getBoundingClientRect().top);
    expect(Math.abs(top - 60)).toBeLessThan(20);
  }).toPass({ timeout: 4000 });
});
