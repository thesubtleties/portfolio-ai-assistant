import { expect, test, vi } from 'vitest';
import { createFilm, retime, schedule, type Run } from './film';
import cues from './cues.json';
import { songs } from './songs';
import { story } from './story';

const runs: Run[] = [
  { song: 'a', end: 30, pages: { one: 10, two: 15, three: 22 } },
  { song: 'b', end: 9, pages: { four: 4, five: 6 } },
];
const ids = ['cover', 'one', 'two', 'three', 'four', 'five'];

const setup = (heard: () => number | null = () => null) => {
  const shown: string[] = [];
  const cue = vi.fn();
  const onState = vi.fn();
  const film = createFilm({ ids, runs, show: (i) => shown.push(ids[i]), cue, heard, onState });
  const wait = (seconds: number) => { for (let i = 0; i < seconds * 10; i++) film.tick(0.1); };
  return { film, shown, cue, onState, wait };
};

test('pages follow the clock, across songs', () => {
  const found = schedule(runs, ids).slice(1).map((c) => [c.id, c.time]);
  expect(found).toEqual([['one', 0], ['two', 5], ['three', 12], ['four', 20], ['five', 22]]);
});

test('a page without a time yet fits in between', () => {
  const found = schedule(runs, ['cover', 'one', 'new', 'two']);
  expect(found[2]).toMatchObject({ id: 'new', run: 0, at: 12.5 });
});

test('it plays through by itself without sound, and ends on the last page', () => {
  const { film, shown, cue, onState, wait } = setup();
  film.start();
  expect(cue).toHaveBeenLastCalledWith('a', 10);
  wait(5.2);
  expect(shown).toEqual(['one', 'two']);
  wait(15);
  expect(shown.at(-1)).toBe('four');
  expect(cue).toHaveBeenLastCalledWith('b', 4);
  wait(3);
  expect(shown.at(-1)).toBe('five');
  expect(onState).toHaveBeenLastCalledWith('done');
});

test('a song can blend in under the one before it, without being started twice', () => {
  const blended: Run[] = [runs[0], { ...runs[1], lead: 3 }];
  const cue = vi.fn();
  const film = createFilm({ ids, runs: blended, show: () => {}, cue, heard: () => null, onState: () => {} });
  film.start();
  for (let i = 0; i < 172; i++) film.tick(0.1);
  expect(cue).toHaveBeenCalledTimes(2);
  const [song, from] = cue.mock.calls[1];
  expect(song).toBe('b');
  expect(from).toBeCloseTo(1, 0); // three seconds before its first page
  for (let i = 0; i < 40; i++) film.tick(0.1);
  expect(cue).toHaveBeenCalledTimes(2);
  expect(film.index).toBe(4);
});

test('pausing stops everything where it is', () => {
  const { film, shown, wait } = setup();
  film.start();
  wait(3);
  film.pause();
  wait(60);
  expect(shown).toEqual(['one']);
  film.resume();
  wait(2.5);
  expect(shown).toEqual(['one', 'two']);
});

test('it follows the song when there is one, even if the song is slow to start', () => {
  let song = 10;
  const { film, shown, wait } = setup(() => song);
  film.start();
  wait(1); // still loading
  expect(film.at).toBe(10);
  for (let i = 0; i < 52; i++) { song += 0.1; film.tick(0.1); }
  expect(film.at).toBeCloseTo(song, 1);
  expect(shown).toEqual(['one', 'two']);
});

test('a song that never plays does not hold up the story', () => {
  const { film, shown, wait } = setup(() => 0);
  film.start();
  wait(9);
  expect(shown).toEqual(['one', 'two']);
});

test('it waits for a song that is still loading, or that stalls partway', () => {
  let song = 10;
  let busy = true;
  const shown: string[] = [];
  const film = createFilm({ ids, runs, show: (i) => shown.push(ids[i]), cue: () => {}, heard: () => song, loading: () => busy, onState: () => {} });
  const wait = (seconds: number, playing: boolean) => { for (let i = 0; i < seconds * 10; i++) { if (playing) song += 0.1; film.tick(0.1); } };
  film.start();
  wait(8, false);
  expect(film.at).toBe(10);
  busy = false;
  wait(3, true);
  expect(film.at).toBeCloseTo(song, 1);
  busy = true;
  const stalled = film.at;
  wait(6, false);
  expect(film.at).toBeLessThan(stalled + 0.5);
  expect(shown).toEqual(['one']);
});

test('a song that comes in late is brought back to where the story is', () => {
  let song = 10;
  const cue = vi.fn((_: string, seconds: number) => { song = seconds; });
  const film = createFilm({ ids, runs, show: () => {}, cue, heard: () => song, onState: () => {} });
  film.start();
  for (let i = 0; i < 75; i++) film.tick(0.1); // gave up waiting and went on alone
  const calls = cue.mock.calls.length;
  for (let i = 0; i < 30; i++) { song += 0.1; film.tick(0.1); }
  expect(cue.mock.calls.length).toBe(calls + 1);
  expect(Math.abs(song - film.at)).toBeLessThan(0.3);
});

test('jumping straight to the last page is the end too', () => {
  const { film, cue, onState, wait } = setup(() => 34);
  film.seek(22.5);
  const calls = cue.mock.calls.length;
  wait(10);
  expect(onState).toHaveBeenLastCalledWith('done');
  expect(cue.mock.calls.length).toBe(calls); // and it leaves the song alone
});

test('moving a page pushes the ones it bumps into, or carries them along', () => {
  expect(retime(runs, 'two', 21.5)[0].pages).toEqual({ one: 10, two: 21.5, three: 23 });
  expect(retime(runs, 'two', 17, true)[0]).toMatchObject({ end: 32, pages: { one: 10, two: 17, three: 24 } });
});

test('every page of the story has a time, in order, in a song that exists', () => {
  const all = schedule(cues.runs as unknown as Run[], story.map((m) => m.id)).slice(1);
  for (const [i, cue] of all.entries()) if (i) expect(cue.time, cue.id).toBeGreaterThan(all[i - 1].time);
  for (const run of cues.runs) expect(Object.keys(songs)).toContain(run.song);
});
