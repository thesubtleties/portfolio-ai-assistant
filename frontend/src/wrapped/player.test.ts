import { beforeEach, expect, test, vi } from 'vitest';
import { createPlayer, type Track } from './player';
import type { Song } from './songs';

const song = (over: Partial<Song> = {}): Song => ({
  file: 'x.m4a', start: 0, volume: 0.6, fade: 2, ...over,
});

interface FakeTrack extends Track {
  playing: boolean;
  level: number;
}
const setup = (songs: Record<string, Song>) => {
  const tracks: Record<string, FakeTrack> = {};
  const player = createPlayer(songs, (_song, id) => {
    const track: FakeTrack = {
      time: 0, playing: false, level: 0,
      prepare: vi.fn(),
      play() { this.playing = true; },
      pause() { this.playing = false; },
      fadeTo(level) { this.level = level; },
    };
    return (tracks[id] = track);
  });
  return { player, tracks };
};

beforeEach(() => vi.useFakeTimers());

test('nothing plays until sound is turned on', () => {
  const { player, tracks } = setup({ a: song({ start: 10 }) });
  player.show('a');
  expect(tracks.a.playing).toBe(false);
  player.setOn(true);
  expect(tracks.a).toMatchObject({ playing: true, time: 10, level: 0.6 });
});

test('changing songs fades the old one out, then pauses it', () => {
  const { player, tracks } = setup({ a: song(), b: song({ volume: 0.4 }) });
  player.setOn(true);
  player.show('a');
  player.show('b');
  expect(tracks.a).toMatchObject({ playing: true, level: 0 });
  expect(tracks.b).toMatchObject({ playing: true, level: 0.4 });
  vi.advanceTimersByTime(2000);
  expect(tracks.a.playing).toBe(false);
});

test('coming back resumes where the song left off', () => {
  const { player, tracks } = setup({ a: song({ start: 10 }), b: song() });
  player.setOn(true);
  player.show('a');
  tracks.a.time = 42;
  player.show('b');
  vi.advanceTimersByTime(3000);
  player.show('a');
  expect(tracks.a).toMatchObject({ playing: true, time: 42, level: 0.6 });
});

test('coming back mid-fade keeps the song going', () => {
  const { player, tracks } = setup({ a: song(), b: song() });
  player.setOn(true);
  player.show('a');
  player.show('b');
  vi.advanceTimersByTime(500);
  player.show('a');
  vi.advanceTimersByTime(5000);
  expect(tracks.a).toMatchObject({ playing: true, level: 0.6 });
  expect(tracks.b.playing).toBe(false);
});

test('the same file used twice keeps two separate places', () => {
  const { player, tracks } = setup({ open: song(), end: song({ start: 132 }) });
  player.setOn(true);
  player.show('open');
  tracks.open.time = 30;
  player.show('end');
  expect(tracks.end.time).toBe(132);
  player.show('open');
  expect(tracks.open.time).toBe(30);
});

test('a chapter without a song goes quiet', () => {
  const { player, tracks } = setup({ a: song() });
  player.setOn(true);
  player.show('a');
  player.show(null);
  vi.advanceTimersByTime(2000);
  expect(tracks.a.playing).toBe(false);
});

test('sound off holds the place, sound on picks it up', () => {
  const { player, tracks } = setup({ a: song() });
  player.setOn(true);
  player.show('a');
  tracks.a.time = 20;
  player.setOn(false);
  vi.advanceTimersByTime(1000);
  expect(tracks.a.playing).toBe(false);
  player.setOn(true);
  expect(tracks.a).toMatchObject({ playing: true, time: 20 });
});

test('a hidden tab goes quiet and comes back', () => {
  const { player, tracks } = setup({ a: song() });
  player.setOn(true);
  player.show('a');
  player.setHidden(true);
  expect(tracks.a.playing).toBe(false);
  player.setHidden(false);
  expect(tracks.a.playing).toBe(true);
});

test('a looping song dips and returns before the part it must not reach', () => {
  const { player, tracks } = setup({ a: song({ loop: [5, 80] }) });
  player.setOn(true);
  player.show('a');
  tracks.a.time = 79.5;
  vi.advanceTimersByTime(250);
  expect(tracks.a.level).toBe(0);
  vi.advanceTimersByTime(1000);
  expect(tracks.a).toMatchObject({ time: 5, level: 0.6, playing: true });
});

test('leaving during a loop dip does not bring the song back', () => {
  const { player, tracks } = setup({ a: song({ loop: [5, 80] }), b: song() });
  player.setOn(true);
  player.show('a');
  tracks.a.time = 79.5;
  vi.advanceTimersByTime(250);
  player.show('b');
  vi.advanceTimersByTime(4000);
  expect(tracks.a).toMatchObject({ playing: false, level: 0 });
});
