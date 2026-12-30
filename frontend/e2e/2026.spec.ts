import { expect, test, type Page } from '@playwright/test';
import { story } from '../src/wrapped/story';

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

const root = (page: Page) => page.locator('[data-story]');
const at = async (page: Page, id: string) => {
  await expect(root(page)).toHaveAttribute('data-active', id);
  await expect(root(page)).toHaveAttribute('data-settled', 'true', { timeout: 15_000 });
};

// The whole year, split into stretches that share their end points, so every
// transition is walked and they can run at the same time.
const STRETCH = 5;
for (let from = 0; from < story.length - 1; from += STRETCH) {
  const stretch = story.slice(from, from + STRETCH + 1);
  test(`walks from ${stretch[0].id} to ${stretch.at(-1)!.id}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`/2026#${stretch[0].id}`);
    for (const [i, moment] of stretch.entries()) {
      if (i > 0) await page.keyboard.press('ArrowDown');
      await at(page, moment.id);
    }
  });
}

test('stops at the end, and goes back a step', async ({ page }) => {
  await page.goto('/2026#closing');
  await at(page, 'closing');
  await expect(page.getByRole('link', { name: 'GitHub' })).toBeVisible();
  await page.keyboard.press('ArrowDown');
  await at(page, 'closing');
  await page.keyboard.press('ArrowUp');
  await at(page, '2027-2');
  await expect(page.getByRole('link', { name: 'GitHub' })).toBeHidden();
});

const songRequests = (page: Page) => {
  const seen: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('/audio/')) seen.push(new URL(request.url()).pathname);
  });
  return seen;
};
// The real songs are not in the repo, so these stand in for missing files.
const withoutSongs = (page: Page) =>
  page.route('**/audio/**', (route) => route.fulfill({ status: 404 }));

test('starting without sound never loads a song', async ({ page }) => {
  const seen = songRequests(page);
  await page.goto('/2026');
  await at(page, 'opening');
  await page.getByRole('button', { name: 'Without' }).click();
  await at(page, 'before-1');
  await expect(page.getByRole('button', { name: 'Sound', exact: true })).toHaveAttribute('aria-pressed', 'false');
  expect(seen).toEqual([]);
});

test('starting with sound loads the first song, and missing songs break nothing', async ({ page }) => {
  await withoutSongs(page);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const seen = songRequests(page);
  await page.goto('/2026');
  await at(page, 'opening');
  await page.getByRole('button', { name: 'With sound' }).click();
  await at(page, 'before-1');
  await expect(page.getByRole('button', { name: 'Sound', exact: true })).toHaveAttribute('aria-pressed', 'true');
  expect(seen).toContain('/audio/shooting-stars.m4a');
  await page.keyboard.press('ArrowDown');
  await at(page, 'before-2');
  expect(errors).toEqual([]);
});

test('sound can be turned on part way through', async ({ page }) => {
  await withoutSongs(page);
  const seen = songRequests(page);
  await page.goto('/2026#august-1');
  await at(page, 'august-1');
  expect(seen).toEqual([]);
  await page.getByRole('button', { name: 'Sound', exact: true }).click();
  await expect.poll(() => seen).toContain('/audio/pink-skies.m4a');
});

test('the tuning panel is not part of the real site', async ({ page }) => {
  await page.goto('/2026');
  await at(page, 'opening');
  await expect(page.locator('[data-tune]')).toHaveCount(0);
});

test('one burst of scrolling moves one moment', async ({ page }) => {
  await page.goto('/2026#before-1');
  await at(page, 'before-1');
  await page.mouse.move(600, 400);
  for (const delta of [120, 100, 80, 60, 40, 20, 10, 5]) await page.mouse.wheel(0, delta);
  await page.waitForTimeout(500);
  await expect(root(page)).toHaveAttribute('data-active', 'before-2');
});

test('changing your mind mid-transition lands cleanly', async ({ page }) => {
  await page.goto('/2026#bike-2');
  await at(page, 'bike-2');
  await page.keyboard.press('ArrowDown');
  await page.waitForTimeout(700);
  await page.keyboard.press('ArrowUp');
  await at(page, 'bike-2');
  await expect(root(page)).toHaveCSS('background-color', 'rgb(156, 63, 30)');
  const visible = await page
    .locator('.moment')
    .evaluateAll((els) =>
      els.filter((el) => getComputedStyle(el).visibility === 'visible').map((el) => (el as HTMLElement).dataset.id)
    );
  expect(visible).toEqual(['bike-2']);
});

test('Mocha’s name appears, then fades', async ({ page }) => {
  await page.goto('/2026#mocha-1');
  await at(page, 'mocha-1');
  const name = page.locator('[data-id="mocha-1"] .vanish').first();
  await expect(name).toHaveCSS('opacity', '1');
  await expect(name).toHaveCSS('opacity', '0', { timeout: 8000 });
});

test('an unknown moment in the address starts at the beginning', async ({ page }) => {
  await page.goto('/2026#nope');
  await expect(root(page)).toHaveAttribute('data-active', 'opening');
});

test('if the script never loads, the words still show', async ({ page }) => {
  await page.route(/_assets\/.*\.js/, (route) => route.abort());
  await page.goto('/2026');
  await expect(page.locator('[data-id="before-1"]')).toBeVisible({ timeout: 6000 });
});

for (const [width, height] of [[320, 568], [667, 375]] as const) {
  test(`nothing is cut off at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/2026');
    await at(page, 'opening');
    const cut = await page.locator('.moment .words').evaluateAll((els) =>
      els
        .filter((el) => {
          const box = el.getBoundingClientRect();
          return box.top < 0 || box.bottom > window.innerHeight || el.scrollWidth > el.clientWidth;
        })
        .map((el) => (el.parentElement as HTMLElement).dataset.id)
    );
    expect(cut).toEqual([]);
  });
}

test('text is a comfortable size on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/2026');
  const size = await page
    .locator('[data-id="before-1"] .line')
    .evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  expect(size).toBeGreaterThanOrEqual(24);
});

test('the back link stays readable after quick steps', async ({ page }) => {
  await page.goto('/2026#home-1');
  await at(page, 'home-1');
  await page.keyboard.press('ArrowUp');
  await page.waitForTimeout(400);
  await page.keyboard.press('ArrowUp');
  await at(page, 'people-1');
  await expect(page.locator('.back')).toHaveCSS('color', 'rgb(248, 249, 250)');
});

test('buttons move forward and back without any scrolling', async ({ page }) => {
  await page.goto('/2026#before-1');
  await at(page, 'before-1');
  await page.getByRole('button', { name: 'Next' }).click();
  await at(page, 'before-2');
  await page.getByRole('button', { name: 'Previous' }).focus();
  await page.keyboard.press('Enter');
  await at(page, 'before-1');
});

test('a late script leaves someone who is already reading alone', async ({ page }) => {
  // Hold every script until the same moment, just after the 4 second fallback.
  const arrival = new Promise((done) => setTimeout(done, 6000));
  await page.route(/_assets\/.*\.js/, async (route) => {
    await arrival;
    await route.continue();
  });
  await page.goto('/2026', { waitUntil: 'commit' });
  await expect(page.locator('[data-id="before-1"]')).toBeVisible({ timeout: 5400 });
  await page.evaluate(() => window.scrollTo(0, 1500));
  await page.waitForTimeout(4000);
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(1000);
  await expect(page.locator('[data-id="closing"]')).toBeVisible();
});

test('if the script breaks while starting, the words still show', async ({ page }) => {
  await page.addInitScript(() => {
    window.matchMedia = () => {
      throw new Error('broken on purpose');
    };
  });
  await page.goto('/2026');
  await expect(page.locator('[data-id="before-1"]')).toBeVisible({ timeout: 6000 });
});

test('sideways swipes are left to the browser', async ({ page }) => {
  await page.goto('/2026#before-1');
  await at(page, 'before-1');
  const blocked = await page.evaluate(() =>
    Array.from({ length: 10 }, () => {
      const event = new WheelEvent('wheel', { deltaX: -90, deltaY: 3, cancelable: true, bubbles: true });
      document.body.dispatchEvent(event);
      return event.defaultPrevented;
    }).some(Boolean)
  );
  expect(blocked).toBe(false);
  await expect(root(page)).toHaveAttribute('data-active', 'before-1');
});
