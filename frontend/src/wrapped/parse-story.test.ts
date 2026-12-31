import { expect, test } from 'vitest';
import { parseStory } from './parse-story';

const parse = (text: string) => parseStory(text);
const doc = `
> a note at the top

# Opening
song: shooting stars quiet
color: white

2026

# Before
color: slate

First line.
Second line.

---

Next page.

# The Bike
song: glorious
color: ember
pace: slow

Vroom.
---
color: rose
pace: normal
> sun goes down here
Sunset.

# Quiet
(just color)

# Closing
Thanks.
`;

test('sections and pages become moments with readable ids', () => {
  expect(parse(doc).map((m) => m.id)).toEqual([
    'opening', 'before-1', 'before-2', 'the-bike-1', 'the-bike-2', 'quiet', 'closing',
  ]);
});

test('the first page opens, the last closes, and a page can be just color', () => {
  expect(parse(doc).map((m) => m.kind)).toEqual([
    'opening', 'text', 'text', 'text', 'text', 'blank', 'closing',
  ]);
});

test('each line of text is its own line, and notes never show up', () => {
  const story = parse(doc);
  expect(story[1].lines).toEqual(['First line.', 'Second line.']);
  expect(story[4].lines).toEqual(['Sunset.']);
  expect(JSON.stringify(story)).not.toContain('note at the top');
});

test('song, color and pace carry on until something changes them', () => {
  const story = parse(doc);
  expect(story.map((m) => m.song)).toEqual([
    'shooting stars quiet', 'shooting stars quiet', 'shooting stars quiet',
    'glorious', 'glorious', 'glorious', 'glorious',
  ]);
  expect(story[2].bg).toBe(story[1].bg);
  expect(story[4].bg).not.toBe(story[3].bg);
  expect(story.map((m) => m.pace)).toEqual([1, 1, 1, 1.5, 1, 1, 1]);
});

test('song: none goes silent', () => {
  expect(parse('# A\nsong: glorious\nhi\n---\nsong: none\nbye')[1].song).toBeNull();
});

test('a hex color works and picks readable text', () => {
  const [dark, light] = parse('# A\ncolor: #102030\nhi\n---\ncolor: #F0F0E0\nbye');
  expect(dark).toMatchObject({ bg: '#102030', ink: 'light' });
  expect(light).toMatchObject({ bg: '#F0F0E0', ink: 'dark' });
});

test('typing is tidied: quotes, dots, capitals, and punctuation outside marks', () => {
  const [m] = parse('# A\nColor: Slate\nIt\'s "fine"...\nWe built *something*.\n~Mocha and~, Pi');
  expect(m.lines).toEqual(['It’s “fine”…', 'We built *something.*', '~Mocha and,~ Pi']);
});

test('a sentence with a colon is just a sentence', () => {
  expect(parse('# A\nHi.\ncolor: is a word too')[0].lines).toEqual(['Hi.', 'color: is a word too']);
});

test('repeated section names still get their own ids', () => {
  const ids = parse('# A\nx\n# B\ny\n# A\nz').map((m) => m.id);
  expect(new Set(ids).size).toBe(3);
});

test('extra breaks and empty sections are ignored', () => {
  expect(parse('# A\n---\n\nhi\n\n---\n---\n# B\n\n# C\nbye').map((m) => m.lines)).toEqual([['hi'], ['bye']]);
});

test('mistakes say where they are and what would work', () => {
  expect(() => parse('# A\ncolor: purpel\nhi')).toThrow(/line 2.*purpel.*slate/s);
  expect(() => parse('# A\n\nsong: glorius\nhi')).toThrow(/line 3.*glorius.*glorious/s);
  expect(() => parse('# A\npace: zoom\nhi')).toThrow(/line 2.*zoom.*slow/s);
});

test('(beat) holds the next line back, and more of them hold it longer', () => {
  const [m] = parse('# A\nI got her.\n(beat)\nShe got me.\n(Beat)\n(beat)\nThe end.\n(beat)');
  expect(m.lines).toEqual(['I got her.', 'She got me.', 'The end.']);
  expect(m.beats).toEqual([0, 1, 2]);
});

test('a beat does not carry over to the next page', () => {
  const story = parse('# A\none\n(beat)\n---\ntwo\n---\n(beat)\n---\nthree');
  expect(story.map((m) => m.beats)).toEqual([[0], [0], [0]]);
});

test('a page with no words can hold for some beats', () => {
  const story = parse('# A\nhi\n---\n(just color)\n(beat)\n(beat)\n---\n(just color)\n---\nbye');
  expect(story.map((m) => m.hold)).toEqual([0, 2, 0, 0]);
});
