import { expect, test } from 'vitest';
import { cannotWrite, isHandwritten, write } from './handwriting';
import { parseStory } from './parse-story';
import { plainText } from './text';

test('a line in underscores is handwritten', () => {
  expect(isHandwritten('_August 13_')).toBe(true);
  expect(isHandwritten('snake_case is not')).toBe(false);
  expect(plainText('_August 13_')).toBe('August 13');
});

test('it is written one stroke at a time, left to right, and splits at the dash', () => {
  const parts = write('October 9, 1944 – August 13, 2026');
  expect(parts).toHaveLength(2);
  for (const part of parts) {
    expect(part.width).toBeGreaterThan(400);
    expect(part.strokes.length).toBeGreaterThan(10);
    const starts = part.strokes.map((stroke) => stroke.x);
    expect([...starts].sort((a, b) => a - b)).toEqual(starts);
  }
});

test('letters nobody has drawn yet are reported with the line', () => {
  expect(cannotWrite('October 9')).toBe('');
  expect(cannotWrite('Zebra')).toBe('Za');
  expect(() => parseStory('# A\nhi\n_Zebra_')).toThrow(/line 3.*Z/s);
});
