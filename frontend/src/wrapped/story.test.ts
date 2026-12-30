import { expect, test } from 'vitest';
import { COLORS, contrast, INK } from './look';
import { story } from './story';

test('the story has a beginning and an end', () => {
  expect(story.length).toBeGreaterThan(2);
  expect(story[0].kind).toBe('opening');
  expect(story.at(-1)!.kind).toBe('closing');
});

test.each(Object.entries(COLORS))('%s is readable', (_name, look) => {
  expect(contrast(INK[look.ink], look.bg)).toBeGreaterThanOrEqual(4.5);
  expect(contrast(look.accent, look.bg)).toBeGreaterThanOrEqual(3);
});
