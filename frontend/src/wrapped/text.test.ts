import { expect, test } from 'vitest';
import { parseLine, plainText } from './text';

const plain = { accent: false, vanish: false };

test('splits a line into words', () => {
  expect(parseLine('Hello there')).toEqual([
    { text: 'Hello', ...plain },
    { text: 'there', ...plain },
  ]);
});

test('marks accent and vanishing words, across several words', () => {
  expect(parseLine('~Mocha and~ Pi *are great.*')).toEqual([
    { text: 'Mocha', accent: false, vanish: true },
    { text: 'and', accent: false, vanish: true },
    { text: 'Pi', ...plain },
    { text: 'are', accent: true, vanish: false },
    { text: 'great.', accent: true, vanish: false },
  ]);
});

test('plain text drops the marks', () => {
  expect(plainText('~Mocha and~ Pi *are great.*')).toBe('Mocha and Pi are great.');
});
