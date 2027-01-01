import { expect, test } from 'vitest';
import { createWheelGate, keyStep } from './gestures';

const feed = (events: Array<[delta: number, at: number]>) => {
  const gate = createWheelGate();
  return events.map(([delta, at]) => gate(delta, at)).filter((step) => step !== 0);
};
const flick = (from: number, start: number, events = 80): Array<[number, number]> =>
  Array.from({ length: events }, (_, i) => [from * 0.95 ** i, start + i * 16]);

test('one flick with a long momentum tail is one step', () => {
  expect(feed(flick(120, 1000))).toEqual([1]);
});

test('separate mouse wheel notches are separate steps', () => {
  expect(feed([[120, 0], [120, 400], [-120, 800]])).toEqual([1, 1, -1]);
});

test('a second flick during the first one’s momentum counts', () => {
  expect(feed([...flick(120, 0, 60), ...flick(140, 976, 60)])).toEqual([1, 1]);
});

test('a stray nudge does nothing', () => {
  expect(feed([[2, 0], [3, 16]])).toEqual([]);
});

const key = (over: object) => ({
  key: '', shiftKey: false, ctrlKey: false, metaKey: false, altKey: false,
  repeat: false, onControl: false, ...over,
});

test('keys move one step', () => {
  expect(keyStep(key({ key: 'ArrowDown' }))).toBe(1);
  expect(keyStep(key({ key: 'PageUp' }))).toBe(-1);
  expect(keyStep(key({ key: ' ' }))).toBe(1);
  expect(keyStep(key({ key: ' ', shiftKey: true }))).toBe(-1);
});

test('held keys, shortcuts, and Space on a button are left alone', () => {
  expect(keyStep(key({ key: 'ArrowDown', repeat: true }))).toBe(0);
  expect(keyStep(key({ key: 'ArrowLeft', altKey: true }))).toBe(0);
  expect(keyStep(key({ key: ' ', onControl: true }))).toBe(0);
  expect(keyStep(key({ key: 'a' }))).toBe(0);
});
