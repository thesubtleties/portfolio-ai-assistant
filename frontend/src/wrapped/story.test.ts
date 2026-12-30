import { expect, test } from 'vitest';
import { INK, story } from './story';

const luminance = (hex: string): number => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string): number => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

test('ids are unique, and it opens and closes in the right place', () => {
  expect(new Set(story.map((m) => m.id)).size).toBe(story.length);
  expect(story[0].kind).toBe('opening');
  expect(story.at(-1)!.kind).toBe('closing');
});

test('chapters run in the agreed order', () => {
  const chapters = story.map((m) => m.chapter).filter((c, i, all) => c !== all[i - 1]);
  expect(chapters).toEqual([
    'opening', 'before', 'nashville', 'bike', 'august', 'mocha',
    'quiet', 'people', 'home', 'building', '2027', 'closing',
  ]);
});

test.each(story.map((m) => [m.id, m] as const))('%s is readable', (_id, m) => {
  expect(contrast(INK[m.ink], m.bg)).toBeGreaterThanOrEqual(4.5);
  expect(contrast(m.accent, m.bg)).toBeGreaterThanOrEqual(3);
});

test('punctuation sits inside the marks', () => {
  for (const line of story.flatMap((m) => m.lines)) {
    expect(line).not.toMatch(/(^|\s)(\*[^*]+\*|~[^~]+~)\S/);
  }
});
