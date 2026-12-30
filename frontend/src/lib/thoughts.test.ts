import { expect, test } from 'vitest';
import { formatDate, hrefFor, newestFirst } from './thoughts';

const entry = (id: string, date: string, link?: string) => ({
  id,
  data: { date: new Date(date), link },
});

test('normal posts link to their own page', () => {
  expect(hrefFor(entry('hello', '2026-06-05'))).toBe('/thoughts/hello');
});

test('an entry with a link goes there instead', () => {
  expect(hrefFor(entry('2026', '2026-12-31', '/2026'))).toBe('/2026');
});

test('newest posts come first and the input is left alone', () => {
  const input = [entry('old', '2026-01-01'), entry('new', '2026-12-31')];
  expect(newestFirst(input).map((e) => e.id)).toEqual(['new', 'old']);
  expect(input[0].id).toBe('old');
});

test('dates do not slip a day in American time zones', () => {
  const before = process.env.TZ;
  process.env.TZ = 'America/Phoenix';
  expect(formatDate(new Date('2026-06-05'))).toBe('June 5, 2026');
  process.env.TZ = before;
});
