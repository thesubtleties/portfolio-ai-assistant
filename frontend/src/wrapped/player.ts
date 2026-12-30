import type { Song } from './songs';

/** One song's sound, wherever it comes from. */
export interface Track {
  time: number;
  /** Start loading ahead of time. */
  prepare(): void;
  play(): void;
  pause(): void;
  fadeTo(level: number, seconds: number): void;
}

export interface Player {
  /** The song for this part of the story, or null for silence. */
  show(id: string | null): void;
  prepare(id: string | null): void;
  setOn(on: boolean): void;
  setHidden(hidden: boolean): void;
  /** For tuning: what is playing, and where. */
  now(): { id: string; track: Track } | null;
}

const OFF_FADE = 0.4;
const LOOP_DIP = 0.8;
const CHECK_MS = 200;

interface Entry {
  song: Song;
  track: Track;
  started: boolean;
  timer?: ReturnType<typeof setTimeout>;
}

export function createPlayer(
  songs: Record<string, Song>,
  createTrack: (song: Song, id: string) => Track
): Player {
  const entries: Record<string, Entry> = {};
  for (const [id, song] of Object.entries(songs)) {
    entries[id] = { song, track: createTrack(song, id), started: false };
  }
  let current: string | null = null;
  let on = false;
  let hidden = false;
  let dipping = false;

  const active = () => (current === null ? null : entries[current]);

  const start = () => {
    const entry = active();
    if (!entry || !on || hidden) return;
    clearTimeout(entry.timer);
    dipping = false;
    if (!entry.started) {
      entry.started = true;
      entry.track.time = entry.song.start;
    }
    entry.track.play();
    entry.track.fadeTo(entry.song.volume, entry.song.fade);
  };

  const stop = (entry: Entry | null, seconds: number) => {
    if (!entry) return;
    clearTimeout(entry.timer);
    entry.track.fadeTo(0, seconds);
    entry.timer = setTimeout(() => entry.track.pause(), seconds * 1000);
  };

  setInterval(() => {
    const entry = active();
    if (!entry?.song.loop || !entry.started || !on || hidden || dipping) return;
    const [from, to] = entry.song.loop;
    if (entry.track.time < to - LOOP_DIP) return;
    dipping = true;
    entry.track.fadeTo(0, LOOP_DIP);
    entry.timer = setTimeout(() => {
      dipping = false;
      entry.track.time = from;
      entry.track.fadeTo(entry.song.volume, LOOP_DIP);
    }, LOOP_DIP * 1000);
  }, CHECK_MS);

  return {
    show(id) {
      const target = id !== null && id in entries ? id : null;
      if (target === current) return;
      const leaving = active();
      current = target;
      dipping = false;
      stop(leaving, leaving?.song.fade ?? 0);
      start();
    },
    prepare(id) {
      if (on && id !== null) entries[id]?.track.prepare();
    },
    setOn(value) {
      if (value === on) return;
      on = value;
      if (on) start();
      else stop(active(), OFF_FADE);
    },
    setHidden(value) {
      hidden = value;
      if (!hidden) return start();
      for (const entry of Object.values(entries)) {
        clearTimeout(entry.timer);
        entry.track.pause();
      }
    },
    now: () => (current === null ? null : { id: current, track: entries[current].track }),
  };
}
