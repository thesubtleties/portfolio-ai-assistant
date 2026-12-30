import { expect, test, vi } from 'vitest';
import { createNavigator } from './navigator';

const setup = (count = 4, start = 0) => {
  const onShow = vi.fn();
  const onFinish = vi.fn();
  const nav = createNavigator({ count, start, onShow, onFinish });
  nav.begin();
  onShow.mockClear();
  return { nav, onShow, onFinish };
};

test('begin shows the starting moment', () => {
  const onShow = vi.fn();
  createNavigator({ count: 3, start: 1, onShow, onFinish: vi.fn() }).begin();
  expect(onShow).toHaveBeenCalledWith(1, false);
});

test('next finishes the writing first, then moves on', () => {
  const { nav, onShow, onFinish } = setup();
  nav.next();
  expect(onFinish).toHaveBeenCalledTimes(1);
  expect(onShow).not.toHaveBeenCalled();
  nav.next();
  expect(onShow).toHaveBeenCalledWith(1, false);
});

test('next moves straight on once the words have settled', () => {
  const { nav, onShow, onFinish } = setup();
  nav.settled(0);
  nav.next();
  expect(onFinish).not.toHaveBeenCalled();
  expect(onShow).toHaveBeenCalledWith(1, false);
});

test('prev leaves at once and shows the moment already written', () => {
  const { nav, onShow } = setup(4, 2);
  nav.prev();
  expect(onShow).toHaveBeenCalledWith(1, true);
  nav.next();
  expect(onShow).toHaveBeenLastCalledWith(2, false);
});

test('a late settle from an old moment is ignored', () => {
  const { nav, onFinish } = setup();
  nav.settled(0);
  nav.next();
  nav.settled(0);
  nav.next();
  expect(onFinish).toHaveBeenCalledTimes(1);
  expect(nav.index).toBe(1);
});

test('the ends are solid', () => {
  const first = setup();
  first.nav.prev();
  expect(first.onShow).not.toHaveBeenCalled();
  const last = setup(3, 2);
  last.nav.settled(2);
  last.nav.next();
  expect(last.onShow).not.toHaveBeenCalled();
});

test('jump goes either way and ignores bad or current targets', () => {
  const { nav, onShow } = setup(4, 1);
  nav.jump(3);
  expect(onShow).toHaveBeenLastCalledWith(3, false);
  nav.jump(0);
  expect(onShow).toHaveBeenLastCalledWith(0, true);
  onShow.mockClear();
  nav.jump(0);
  nav.jump(-1);
  nav.jump(9);
  expect(onShow).not.toHaveBeenCalled();
});

test('a page that holds ignores next until its words are in, but prev still works', () => {
  const onShow = vi.fn();
  const onFinish = vi.fn();
  const nav = createNavigator({ count: 4, start: 1, holds: (i) => i === 1, onShow, onFinish });
  nav.begin();
  onShow.mockClear();
  nav.next();
  nav.next();
  expect(onFinish).not.toHaveBeenCalled();
  expect(onShow).not.toHaveBeenCalled();
  nav.settled(1);
  nav.next();
  expect(onShow).toHaveBeenCalledWith(2, false);
  nav.prev();
  nav.prev();
  expect(onShow).toHaveBeenLastCalledWith(0, true);
});
