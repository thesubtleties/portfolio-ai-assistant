import { expect, test } from '@playwright/test';

test('Thoughts lists posts newest first and links out to 2026', async ({ page }) => {
  await page.goto('/thoughts');
  const links = page.locator('.thought a');
  await expect(links.nth(0)).toHaveAttribute('href', '/2026');
  await expect(links.nth(1)).toHaveAttribute('href', '/thoughts/345-in-nashville');
});

test('a post reads as a page', async ({ page }) => {
  await page.goto('/thoughts/345-in-nashville');
  await expect(page.locator('h1')).toHaveText('3:45 in Nashville');
  await expect(page.getByText('June 5, 2026')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'The South' })).toBeVisible();
});

test('nav links work from other pages and stay plain on the homepage', async ({ page }) => {
  await page.goto('/thoughts');
  await page.locator('.nav-links a', { hasText: 'About' }).click();
  await expect(page).toHaveURL(/\/#about$/);
  await expect(page.locator('.nav-links a', { hasText: 'About' })).toHaveAttribute('href', '#about');
});

test('the nav fits on a narrow phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto('/thoughts');
  const fits = await page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth
  );
  expect(fits).toBe(true);
  const tops = await page
    .locator('.nav-links a:visible')
    .evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().top)));
  expect(new Set(tops).size).toBe(1);
  const heights = await page
    .locator('.nav-links a:visible')
    .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height));
  expect(Math.max(...heights)).toBeLessThan(40);
});

for (const width of [360, 390, 430]) {
  test(`the nav links keep clear of the logo at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/thoughts');
    const logo = (await page.locator('.logo').boundingBox())!;
    const first = (await page.locator('.nav-links a').first().boundingBox())!;
    expect(first.x - (logo.x + logo.width)).toBeGreaterThanOrEqual(12);
  });
}
