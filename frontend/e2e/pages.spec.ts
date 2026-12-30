import { expect, test } from '@playwright/test';

test('unknown addresses show a not-found page', async ({ page }) => {
  const response = await page.goto('/does-not-exist');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'Nothing here' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Back home' })).toHaveAttribute('href', '/');
});

test('the live server health check gets its own answer', async ({ request }) => {
  const response = await request.get('/healthz');
  expect(response.status()).toBe(200);
  expect((await response.text()).trim()).toBe('ok');
});

test('the old chat test page is not public', async ({ request }) => {
  expect((await request.get('/test-chat')).status()).toBe(404);
});

test('folders do not list their files', async ({ request }) => {
  expect((await request.get('/images/')).status()).toBe(404);
});
