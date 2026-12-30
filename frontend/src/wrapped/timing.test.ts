import { expect, test } from 'vitest';
import { wordStarts } from './timing';

const pace = { stagger: 0.1, word: 0.7, beat: 1.2 };

test('words follow one another across lines', () => {
  expect(wordStarts([2, 1], [0, 0], pace).map((t) => +t.toFixed(2))).toEqual([0, 0.1, 0.2]);
});

test('a beat waits for the words before it to finish, then holds', () => {
  // The second word starts at 0.1 and takes 0.7, then a 1.2 second beat.
  expect(wordStarts([2, 1], [0, 1], pace).map((t) => +t.toFixed(2))).toEqual([0, 0.1, 2]);
  expect(wordStarts([2, 1], [0, 2], pace).map((t) => +t.toFixed(2))).toEqual([0, 0.1, 3.2]);
});

test('a beat can come before the first word', () => {
  expect(wordStarts([1], [1], pace)).toEqual([1.2]);
});
