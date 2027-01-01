import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { credits } from '../src/wrapped/credits';
import { INK } from '../src/wrapped/look';
import { parseStory } from '../src/wrapped/parse-story';
import { songs } from '../src/wrapped/songs';

// These tests follow whatever story.md says, so rewriting it can't break them.
const story = parseStory(
  readFileSync(new URL('../src/wrapped/story.md', import.meta.url), 'utf8')
);
const [, second, third] = story;
const last = story.at(-1)!;
const beforeLast = story.at(-2)!;
const rgb = (hex: string) =>
  `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')})`;

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the year reads as a normal page', async ({ page }) => {
    await page.goto('/2026');
    await expect(page).toHaveTitle('2026 | Steven Glab');
    await expect(page.locator(`[data-id="${second.id}"]`)).toBeVisible();
    await expect(page.locator(`[data-id="${last.id}"]`)).toBeVisible();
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
  await page.goto(`/2026#${last.id}`);
  await at(page, last.id);
  await expect(page.getByRole('link', { name: 'GitHub' })).toBeVisible();
  await page.keyboard.press('ArrowDown');
  await at(page, last.id);
  await page.keyboard.press('ArrowUp');
  await at(page, beforeLast.id);
  await expect(page.getByRole('link', { name: 'GitHub' })).toBeHidden();
});

test('the end says whose songs these are', async ({ page }) => {
  await page.goto(`/2026#${last.id}`);
  await at(page, last.id);
  for (const { title, listen } of credits) {
    for (const { place, href } of listen) {
      await expect(page.getByRole('link', { name: `${title} on ${place}` })).toHaveAttribute('href', href);
    }
  }
  await expect(page.getByRole('link', { name: `${credits[0].title} on Spotify` })).toBeInViewport({ ratio: 1 });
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
  await at(page, story[0].id);
  await page.getByRole('button', { name: 'Without' }).click();
  await at(page, second.id);
  await expect(page.getByRole('button', { name: 'Sound', exact: true })).toHaveAttribute('aria-pressed', 'false');
  expect(seen).toEqual([]);
});

test('starting with sound loads the first song, and missing songs break nothing', async ({ page }) => {
  await withoutSongs(page);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const seen = songRequests(page);
  await page.goto('/2026?scroll');
  await at(page, story[0].id);
  await page.getByRole('button', { name: 'With sound' }).click();
  await at(page, second.id);
  await expect(page.getByRole('button', { name: 'Sound', exact: true })).toHaveAttribute('aria-pressed', 'true');
  expect(seen).toContain(`/audio/${songs[second.song!].file}`);
  await page.keyboard.press('ArrowDown');
  await at(page, third.id);
  expect(errors).toEqual([]);
});

test('it plays by itself, can be paused, and cannot be skipped', async ({ page }) => {
  await page.goto('/2026');
  await at(page, story[0].id);
  await page.getByRole('button', { name: 'Without' }).click();
  await at(page, second.id);
  await expect(page.getByRole('button', { name: 'Next' })).toBeHidden();
  for (const key of ['ArrowDown', 'ArrowDown', 'ArrowUp']) await page.keyboard.press(key);
  await expect(page.locator('[data-hint]')).toHaveClass(/shown/);
  await expect(root(page)).toHaveAttribute('data-active', second.id);
  await page.getByRole('button', { name: 'Pause' }).click();
  await expect(root(page)).toHaveAttribute('data-film', 'paused');
  await page.waitForTimeout(8000); // long past when it would have moved on
  await expect(root(page)).toHaveAttribute('data-active', second.id);
  await page.keyboard.press('Space');
  await expect(root(page)).toHaveAttribute('data-film', 'playing');
  await expect(root(page)).toHaveAttribute('data-active', third.id, { timeout: 15_000 });
});

test('resizing while paused keeps the scene as it was, and it carries on', async ({ page }) => {
  const house = about(/moved in with/i);
  test.skip(!house || story.indexOf(house) !== 4, 'story.md starts differently right now');
  const shown = (name: string) =>
    page.locator(`.theater .${name}`).last().evaluate((el) => {
      const box = el.getBoundingClientRect();
      return getComputedStyle(el).visibility !== 'hidden' && box.right > 0 && box.left < window.innerWidth && box.bottom > 0 && box.top < window.innerHeight;
    });
  await page.goto('/2026');
  await at(page, story[0].id);
  await page.getByRole('button', { name: 'Without' }).click();
  await expect(root(page)).toHaveAttribute('data-active', third.id, { timeout: 12_000 });
  await page.waitForTimeout(3300); // the car has pulled up
  await page.getByRole('button', { name: 'Pause' }).click();
  await page.setViewportSize({ width: 900, height: 700 });
  await page.waitForTimeout(500);
  const scene = async () => [await shown('car'), await shown('home'), await shown('room'), await shown('dust')];
  expect(await scene()).toEqual([true, false, false, false]);
  await page.keyboard.press('Space');
  await page.waitForTimeout(700);
  expect(await scene()).toEqual([true, false, false, false]);
  await expect(root(page)).toHaveAttribute('data-active', story[3].id, { timeout: 12_000 });
  await expect.poll(() => shown('car'), { timeout: 8000 }).toBe(false); // and it still drives away
});

test('the screen stays on while it plays, and can rest when paused', async ({ page }) => {
  await page.addInitScript(() => {
    const log: string[] = ((window as unknown as { log: string[] }).log = []);
    Object.defineProperty(navigator, 'wakeLock', {
      value: { request: async () => (log.push('on'), { released: false, release: async () => void log.push('off') }) },
    });
  });
  const log = () => page.evaluate(() => (window as unknown as { log: string[] }).log);
  await page.goto('/2026');
  await at(page, story[0].id);
  expect(await log()).toEqual([]);
  await page.getByRole('button', { name: 'Without' }).click();
  await expect.poll(log).toEqual(['on']);
  await page.getByRole('button', { name: 'Pause' }).click();
  await expect.poll(log).toEqual(['on', 'off']);
});

test('asking for less motion keeps the scrolling version', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/2026');
  await at(page, story[0].id);
  await page.getByRole('button', { name: 'Without' }).click();
  await at(page, second.id);
  await page.keyboard.press('ArrowDown');
  await at(page, third.id);
});

test('there is no way to wander off until the end', async ({ page }) => {
  await page.goto(`/2026#${third.id}`);
  await at(page, third.id);
  await expect(page.getByRole('link')).toHaveCount(0);
});

test('on a slow connection the ticket waits for the first song', async ({ page }) => {
  let arrive = () => {};
  const arrived = new Promise<void>((done) => (arrive = done));
  await page.route('**/audio/**', async (route) => {
    await arrived;
    await route.fulfill({ status: 404 }).catch(() => {});
  });
  await page.goto('/2026');
  await at(page, story[0].id);
  await page.getByRole('button', { name: 'With sound' }).click();
  await expect(page.getByRole('button', { name: 'Tuning up…' })).toBeVisible();
  await page.waitForTimeout(1500);
  await expect(root(page)).toHaveAttribute('data-active', story[0].id);
  arrive();
  await expect(root(page)).toHaveAttribute('data-active', second.id);
});

test('sound can be turned on part way through', async ({ page }) => {
  const later = story.find((m) => m.song && m.song !== story[0].song)!;
  await withoutSongs(page);
  const seen = songRequests(page);
  await page.goto(`/2026#${later.id}`);
  await at(page, later.id);
  expect(seen).toEqual([]);
  await page.getByRole('button', { name: 'Sound', exact: true }).click();
  await expect.poll(() => seen).toContain(`/audio/${songs[later.song!].file}`);
});

test('notes in story.md never reach the site', async ({ request }) => {
  const html = await (await request.get('/2026')).text();
  expect(html).not.toContain('HOW THIS WORKS');
  for (const script of html.matchAll(/\/_assets\/[^"']+\.js/g)) {
    expect(await (await request.get(script[0])).text()).not.toContain('HOW THIS WORKS');
  }
});

test('the tuning panel is not part of the real site', async ({ page }) => {
  await page.goto('/2026');
  await at(page, story[0].id);
  await expect(page.locator('[data-tune]')).toHaveCount(0);
});

test('one burst of scrolling moves one moment', async ({ page }) => {
  await page.goto(`/2026#${second.id}`);
  await at(page, second.id);
  await page.mouse.move(600, 400);
  for (const delta of [120, 100, 80, 60, 40, 20, 10, 5]) await page.mouse.wheel(0, delta);
  await page.waitForTimeout(500);
  await expect(root(page)).toHaveAttribute('data-active', third.id);
});

test('changing your mind mid-transition lands cleanly', async ({ page }) => {
  const from = story.find((m, i) => i > 0 && story[i + 1] && story[i + 1].bg !== m.bg)!;
  await page.goto(`/2026#${from.id}`);
  await at(page, from.id);
  await page.keyboard.press('ArrowDown');
  await page.waitForTimeout(700);
  await page.keyboard.press('ArrowUp');
  await at(page, from.id);
  await expect(root(page)).toHaveCSS('background-color', rgb(from.bg));
  const visible = await page
    .locator('.moment')
    .evaluateAll((els) =>
      els.filter((el) => getComputedStyle(el).visibility === 'visible').map((el) => (el as HTMLElement).dataset.id)
    );
  expect(visible).toEqual([from.id]);
});

test('fading words appear, then fade', async ({ page }) => {
  const fading = story.find((m) => m.lines.some((line) => line.includes('~')));
  test.skip(!fading, 'story.md has no ~fading~ words right now');
  await page.goto(`/2026#${fading!.id}`);
  await at(page, fading!.id);
  const word = page.locator(`[data-id="${fading!.id}"] .vanish`).first();
  await expect(word).toHaveCSS('opacity', '1');
  await expect(word).toHaveCSS('opacity', '0', { timeout: 8000 });
});

test('an unknown moment in the address starts at the beginning', async ({ page }) => {
  await page.goto('/2026#nope');
  await expect(root(page)).toHaveAttribute('data-active', story[0].id);
});

test('if the script never loads, the words still show', async ({ page }) => {
  await page.route(/_assets\/.*\.js/, (route) => route.abort());
  await page.goto('/2026');
  await expect(page.locator(`[data-id="${second.id}"]`)).toBeVisible({ timeout: 6000 });
});

for (const [width, height] of [[320, 568], [667, 375]] as const) {
  test(`nothing is cut off at ${width}x${height}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width, height });
    await page.goto('/2026');
    await at(page, story[0].id);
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
    .locator(`[data-id="${second.id}"] .line`)
    .evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  expect(size).toBeGreaterThanOrEqual(24);
});

test('the arrows stay readable after quick steps', async ({ page }) => {
  // Two quick steps back, where the text flips between dark and light.
  const start = story.findIndex(
    (m, i) => i > 1 && m.ink !== story[i - 1].ink && story[i - 1].bg === story[i - 2].bg
  );
  test.skip(start < 0, 'story.md has no such spot right now');
  const target = story[start - 2];
  await page.goto(`/2026#${story[start].id}`);
  await at(page, story[start].id);
  await page.keyboard.press('ArrowUp');
  await page.waitForTimeout(400);
  await page.keyboard.press('ArrowUp');
  await at(page, target.id);
  await expect(page.locator('[data-next]')).toHaveCSS('color', rgb(INK[target.ink]));
});

test('buttons move forward and back without any scrolling', async ({ page }) => {
  await page.goto(`/2026#${second.id}`);
  await at(page, second.id);
  await page.getByRole('button', { name: 'Next' }).click();
  await at(page, third.id);
  await page.getByRole('button', { name: 'Previous' }).focus();
  await page.keyboard.press('Enter');
  await at(page, second.id);
});

test('a late script leaves someone who is already reading alone', async ({ page }) => {
  // Hold every script until the same moment, just after the 4 second fallback.
  const arrival = new Promise((done) => setTimeout(done, 6000));
  await page.route(/_assets\/.*\.js/, async (route) => {
    await arrival;
    await route.continue();
  });
  await page.goto('/2026', { waitUntil: 'commit' });
  await expect(page.locator(`[data-id="${second.id}"]`)).toBeVisible({ timeout: 5400 });
  await page.evaluate(() => window.scrollTo(0, 1500));
  await page.waitForTimeout(4000);
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(1000);
  await expect(page.locator(`[data-id="${last.id}"]`)).toBeVisible();
});

test('if the script breaks while starting, the words still show', async ({ page }) => {
  await page.addInitScript(() => {
    window.matchMedia = () => {
      throw new Error('broken on purpose');
    };
  });
  await page.goto('/2026');
  await expect(page.locator(`[data-id="${second.id}"]`)).toBeVisible({ timeout: 6000 });
});

test('sideways swipes are left to the browser', async ({ page }) => {
  await page.goto(`/2026#${second.id}`);
  await at(page, second.id);
  const blocked = await page.evaluate(() =>
    Array.from({ length: 10 }, () => {
      const event = new WheelEvent('wheel', { deltaX: -90, deltaY: 3, cancelable: true, bubbles: true });
      document.body.dispatchEvent(event);
      return event.defaultPrevented;
    }).some(Boolean)
  );
  expect(blocked).toBe(false);
  await expect(root(page)).toHaveAttribute('data-active', second.id);
});

test('a page with a beat cannot be skipped until its words are in', async ({ page }) => {
  // story.md may have no beats right now, so give one page a beat here.
  await page.route('**/2026', async (route) => {
    const response = await route.fetch();
    const html = await response.text();
    const start = html.indexOf(`data-id="${second.id}"`);
    const body =
      html.slice(0, start) + html.slice(start).replace(/data-beats="\d+"/, 'data-beats="2"');
    await route.fulfill({ response, body });
  });
  await page.goto(`/2026#${second.id}`);
  await expect(root(page)).toHaveAttribute('data-holding', 'true');
  for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowDown');
  await expect(root(page)).toHaveAttribute('data-active', second.id);
  await expect(root(page)).toHaveAttribute('data-settled', 'false');
  await at(page, second.id);
  await expect(root(page)).toHaveAttribute('data-holding', 'false');
  await page.keyboard.press('ArrowDown');
  await expect(root(page)).toHaveAttribute('data-active', third.id);
});

test('the cover is staged, clears away, and comes back finished', async ({ page }) => {
  const numbers = page.locator('.theater .number');
  await page.goto('/2026?scroll');
  await expect(numbers).toHaveCount(4);
  await expect(page.getByRole('heading', { level: 1, name: '2026' })).toBeAttached();
  await page.getByRole('button', { name: 'Without' }).click();
  await at(page, second.id);
  await expect(numbers).toHaveCount(0);
  await page.keyboard.press('ArrowUp');
  await at(page, story[0].id);
  await expect(numbers).toHaveCount(4);
  await expect(page.getByRole('button', { name: 'With sound' })).toBeInViewport({ ratio: 1 });
});

test('leaving and returning to the cover quickly leaves one clean set', async ({ page }) => {
  await page.goto('/2026?scroll');
  await at(page, story[0].id);
  for (const key of ['ArrowDown', 'ArrowUp', 'ArrowDown', 'ArrowUp']) {
    await page.keyboard.press(key);
    await page.waitForTimeout(250);
  }
  await at(page, story[0].id);
  await page.waitForTimeout(2500);
  await expect(page.locator('.theater .number')).toHaveCount(4);
  await expect(page.getByRole('button', { name: 'With sound' })).toBeInViewport({ ratio: 1 });
});

test('turning a phone cuts the cover again to fit', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/2026');
  await at(page, story[0].id);
  await page.setViewportSize({ width: 844, height: 390 });
  await page.waitForTimeout(600);
  const boxes = await page
    .locator('.theater .number .shine-1')
    .evaluateAll((els) => els.map((el) => el.getBoundingClientRect()).map((b) => [b.left, b.right]));
  expect(boxes).toHaveLength(4);
  for (const [left, right] of boxes) {
    expect(left).toBeGreaterThan(0);
    expect(right).toBeLessThan(844);
  }
});

test('the ticket does not cover the numbers on a small phone', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/2026');
  await at(page, story[0].id);
  const ticket = (await page.locator('.opening .words').boundingBox())!;
  const lowest = await page
    .locator('.theater .number .shine-1')
    .evaluateAll((els) => Math.max(...els.map((el) => el.getBoundingClientRect().bottom)));
  expect(ticket.y).toBeGreaterThan(lowest - 14);
});

test('a late script still starts the show if nobody has scrolled', async ({ page }) => {
  const arrival = new Promise((done) => setTimeout(done, 5500));
  await page.route(/_assets\/.*\.js/, async (route) => {
    await arrival;
    await route.continue();
  });
  await page.goto('/2026', { waitUntil: 'commit' });
  await expect(page.locator(`[data-id="${second.id}"]`)).toBeVisible({ timeout: 5400 });
  await expect(root(page)).toHaveAttribute('data-active', story[0].id, { timeout: 6000 });
  await expect(page.locator('.theater .number')).toHaveCount(4);
});

test('sharing it shows a picture', async ({ page, request }) => {
  await page.goto('/2026');
  const image = await page.locator('meta[property="og:image"]').getAttribute('content');
  const answer = await request.get(new URL(image!).pathname);
  expect(answer.headers()['content-type']).toContain('image/jpeg');
  expect((await answer.body()).length).toBeLessThan(1_000_000);
});

test('the page needs nothing from other sites', async ({ page }) => {
  const outside: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.protocol.startsWith('http') && url.hostname !== 'localhost') outside.push(url.href);
  });
  await page.goto('/2026');
  await at(page, story[0].id);
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.fonts.check('16px "Crimson Text"'))).toBe(true);
  expect(outside).toEqual([]);
});

const about = (word: RegExp) => story.find((m) => word.test(m.lines.join(' ')));

test('Nashville pages bring their pieces on stage, and going back takes them off', async ({ page }) => {
  const scooter = about(/scooter/i);
  const next = scooter && story[story.indexOf(scooter) + 1];
  test.skip(!scooter || !next || scooter.song !== next.song, 'story.md has no scooter page right now');
  const onScreen = (name: string) =>
    page.locator(`.theater .${name}`).last().evaluate((el) => {
      const box = el.getBoundingClientRect();
      return box.right > 0 && box.left < window.innerWidth;
    });
  await page.goto(`/2026#${story[story.indexOf(scooter!) - 1].id}`);
  await at(page, story[story.indexOf(scooter!) - 1].id);
  expect(await onScreen('scooter')).toBe(false);
  await page.keyboard.press('ArrowDown');
  await at(page, scooter!.id);
  await expect.poll(() => onScreen('scooter')).toBe(true);
  await page.keyboard.press('ArrowUp');
  await expect.poll(() => onScreen('scooter')).toBe(false);
  await expect(page.locator('.theater .city')).toHaveCount(1);
});

test('hurrying through a set, then leaving it, leaves nothing behind', async ({ page }) => {
  const start = story.findIndex((m) => m.song === 'glorious');
  const end = story.findLastIndex((m) => m.song === 'glorious');
  test.skip(start < 1 || end < start, 'story.md has no such set right now');
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(`/2026#${story[start - 1].id}`);
  await at(page, story[start - 1].id);
  while ((await root(page).getAttribute('data-active')) !== story[end + 1].id) {
    await page.keyboard.press('ArrowDown');
    await page.waitForTimeout(120);
  }
  await expect(page.locator('.theater .city')).toHaveCount(0, { timeout: 6000 });
  await page.keyboard.press('ArrowUp');
  await expect(page.locator('.theater .city')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('words never run into the ground on pages with a set', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const size of [{ width: 1440, height: 900 }, { width: 390, height: 844 }, { width: 320, height: 568 }]) {
    await page.setViewportSize(size);
    await page.goto('/2026');
    await at(page, story[0].id);
    // The last page also has its tags, which only need to stay above the two on the edge of the stage.
    const low = await page.locator('.on-stage .words').evaluateAll((els) =>
      els.filter((el) => el.getBoundingClientRect().bottom > window.innerHeight * (el.closest('.closing') ? 0.76 : 0.45))
        .map((el) => (el.parentElement as HTMLElement).dataset.id)
    );
    expect(low).toEqual([]);
  }
});

test('the house set plays through to dinner and back', async ({ page }) => {
  const storm = about(/confused, worried/i);
  const dinner = about(/every day/i);
  test.skip(!storm || !dinner || storm.song !== dinner.song, 'story.md has no such pages right now');
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const inView = (selector: string) =>
    page.locator(`.theater ${selector}`).last().evaluate((el) => {
      const box = el.getBoundingClientRect();
      return box.right > 0 && box.left < window.innerWidth && box.bottom > 0 && box.top < window.innerHeight;
    });
  await page.goto(`/2026#${dinner!.id}`);
  await at(page, dinner!.id);
  await expect(page.locator('.theater .room .person')).toHaveCount(3);
  await expect(page.locator('.theater .room .cat')).toHaveCount(5);
  expect(await inView('.room')).toBe(true);
  expect(await inView('.yard')).toBe(false);
  await page.keyboard.press('ArrowUp');
  await expect.poll(() => inView('.room')).toBe(false);
  expect(await inView('.yard')).toBe(true);
  expect(errors).toEqual([]);
});

test('the hill ends with stars out and his screen still on', async ({ page }) => {
  const dusk = about(/forever be grateful/i);
  test.skip(!dusk || dusk.song !== 'pink skies', 'story.md has no such page right now');
  await page.goto(`/2026#${dusk!.id}`);
  await at(page, dusk!.id);
  const glow = page.locator('.theater .desk .glow');
  expect(Number(await glow.evaluate((el) => getComputedStyle(el).opacity))).toBeGreaterThan(0.5);
  const words = (await page.locator(`[data-id="${dusk!.id}"] .words`).boundingBox())!;
  const tops = await page.locator('.theater .star .fill').evaluateAll((els) => els.map((el) => el.getBoundingClientRect().top));
  expect(tops.length).toBeGreaterThan(4);
  for (const top of tops) expect(top).toBeGreaterThan(words.y + words.height);
});

test('handwriting is hidden, then written, and reads as normal text', async ({ page }) => {
  const line = story.flatMap((m) => m.lines.map((text) => ({ id: m.id, text }))).find(({ text }) => /^_.+_$/.test(text));
  test.skip(!line, 'story.md has no _handwriting_ right now');
  await page.goto(`/2026#${line!.id}`);
  const strokes = page.locator(`[data-id="${line!.id}"] .handwriting path`);
  await expect(strokes.last()).toHaveCSS('opacity', '0');
  await at(page, line!.id);
  await expect(strokes.last()).toHaveCSS('opacity', '1');
  await expect(strokes.last()).toHaveCSS('stroke-dashoffset', '0px');
  await expect(page.locator(`[data-id="${line!.id}"] .sr-only`).last()).toHaveText(line!.text.slice(1, -1));
  const tops = await page
    .locator(`[data-id="${line!.id}"] .handwriting svg`)
    .evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().top)));
  expect(new Set(tops).size).toBe(1);
});

test('Mocha is there at night, and then she is not', async ({ page }) => {
  const together = about(/she got me/i);
  const gone = about(/cherishing/i);
  test.skip(!together || !gone || together.song !== 'parachute', 'story.md has no such pages right now');
  const visible = (selector: string) =>
    page.locator(`.theater ${selector}`).last().evaluate((el) => getComputedStyle(el).visibility === 'visible');
  await page.goto(`/2026#${together!.id}`);
  await at(page, together!.id);
  expect(await visible('.hers .awake')).toBe(true);
  await page.goto('about:blank');
  await page.goto(`/2026#${gone!.id}`);
  await at(page, gone!.id);
  expect(await visible('.hers .awake')).toBe(false);
  expect(await visible('.sleeper')).toBe(true);
});

test('a page with no words waits for its beats', async ({ page }) => {
  const index = story.findIndex((m) => m.kind === 'blank' && m.hold > 0);
  test.skip(index < 0, 'story.md has no such page right now');
  await page.goto(`/2026#${story[index].id}`);
  await expect(root(page)).toHaveAttribute('data-holding', 'true');
  await page.waitForTimeout(1500);
  await page.keyboard.press('ArrowDown');
  await page.waitForTimeout(300);
  await expect(root(page)).toHaveAttribute('data-active', story[index].id);
  await at(page, story[index].id);
  await page.keyboard.press('ArrowDown');
  await expect(root(page)).toHaveAttribute('data-active', story[index + 1].id);
});

test('the Phoenix trip ends up back in Nashville', async ({ page }) => {
  const flight = about(/first flight/i);
  const table = about(/great to be back/i);
  const back = about(/landing back/i);
  test.skip(!flight || !table || !back || flight.song !== 'chant', 'story.md has no such pages right now');
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const inView = (selector: string) =>
    page.locator(`.theater ${selector}`).last().evaluate((el) => {
      const box = el.getBoundingClientRect();
      return box.right > 0 && box.left < window.innerWidth && box.bottom > 0 && box.top < window.innerHeight;
    });
  await page.goto(`/2026#${table!.id}`);
  await at(page, table!.id);
  await expect(page.locator('.theater .room .person')).toHaveCount(2);
  expect(await inView('.room')).toBe(true);
  expect(await inView('.big-plane')).toBe(false);
  await page.keyboard.press('ArrowDown');
  await at(page, back!.id);
  await expect.poll(() => inView('.nashville')).toBe(true);
  await expect.poll(() => inView('.room')).toBe(false);
  expect(errors).toEqual([]);
});

test('the tour loses two people in the rain and keeps the rest', async ({ page }) => {
  const rain = about(/hurt you/i);
  const lifted = about(/count on/i);
  test.skip(!rain || !lifted || rain.song !== 'chant', 'story.md has no such pages right now');
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const shown = (selector: string) =>
    page.locator(`.theater ${selector}`).evaluateAll((els) => els.filter((el) => getComputedStyle(el).visibility === 'visible').length);
  await page.goto(`/2026#${rain!.id}`);
  await at(page, rain!.id);
  await expect.poll(() => shown('.riders .passenger')).toBe(6);
  await expect.poll(() => shown('.shelter')).toBe(2); // everyone stays dry
  await page.goto('about:blank');
  await page.goto(`/2026#${lifted!.id}`);
  await at(page, lifted!.id);
  expect(await shown('.riders .passenger')).toBe(0);
  expect(await shown('.shelter')).toBe(0);
  expect(await shown('.flyer')).toBe(6);
  expect(await shown('.landing')).toBe(0);
  expect(errors).toEqual([]);
});

test('the people under the umbrella only ever go up', async ({ page }) => {
  const lifted = about(/count on/i);
  test.skip(!lifted || lifted.song !== 'chant' || !story[story.indexOf(lifted) + 1], 'story.md has no such page right now');
  await page.setViewportSize({ width: 1037, height: 620 }); // a short, wide window
  await page.goto(`/2026#${lifted!.id}`);
  await at(page, lifted!.id);
  const words = (await page.locator(`[data-id="${lifted!.id}"] .words`).boundingBox())!;
  const canopy = (await page.locator('.theater .flyer-umbrella').boundingBox())!;
  expect(canopy.y).toBeGreaterThan(words.y + words.height - 4);
  const heights = await page.evaluate(async () => {
    const wrapper = document.querySelector('.theater .flyer-umbrella')!.closest('.ground')!.firstElementChild!;
    dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    const seen: number[] = [];
    for (let i = 0; i < 20 && wrapper.isConnected; i++) {
      seen.push((wrapper as SVGGElement).getScreenCTM()!.f);
      await new Promise((done) => setTimeout(done, 80));
    }
    return seen;
  });
  expect(heights.length).toBeGreaterThan(8);
  heights.slice(1).forEach((height, i) => expect(height).toBeLessThanOrEqual(heights[i] + 0.5));
});
