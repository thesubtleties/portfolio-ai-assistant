import type { Song } from './songs';

/** One song's sound, wherever it comes from. */
export interface Track {
  time: number;
  /** Whether enough has arrived to play from here. */
  readonly state: 'loading' | 'ready' | 'failed';
  /** Start loading ahead of time. */
  prepare(): void;
  play(): void;
  pause(): void;
  /** `blending` is for crossing over with another song. */
  fadeTo(level: number, seconds: number, blending?: boolean): void;
}

export interface Player {
  /** The song for this part of the story, or null for silence. */
  show(id: string | null): void;
  /** Starts loading a song. Only once the sound is on, unless it's about to be. */
  prepare(id: string | null, soon?: boolean): void;
  /** Play this song from this moment, wherever it was before. */
  cue(id: string, seconds: number, blend?: number): void;
  /** Where a song is, if it's the one that should be heard right now. */
  heard(id: string): number | null;
  /** How a song's loading is going. */
  state(id: string): Track['state'];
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

  const start = (fade?: number, blending = false) => {
    const entry = active();
    if (!entry || !on || hidden) return;
    clearTimeout(entry.timer);
    dipping = false;
    if (!entry.started) {
      entry.started = true;
      entry.track.time = entry.song.start;
    }
    entry.track.play();
    entry.track.fadeTo(entry.song.volume, fade ?? entry.song.fade, blending);
  };

  const stop = (entry: Entry | null, seconds: number, blending = false) => {
    if (!entry) return;
    clearTimeout(entry.timer);
    entry.track.fadeTo(0, seconds, blending);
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
    prepare(id, soon = false) {
      if ((on || soon) && id !== null) entries[id]?.track.prepare();
    },
    cue(id, seconds, blend) {
      if (!(id in entries)) return this.show(null);
      const leaving = active();
      const entry = entries[id];
      const moved = entry.started && Math.abs(entry.track.time - seconds) > 0.3;
      current = id;
      entry.started = true;
      if (leaving && leaving !== entry) stop(leaving, blend ?? leaving.song.fade, blend !== undefined);
      clearTimeout(entry.timer);
      dipping = false;
      if (leaving === entry && moved && on && !hidden) {
        // Somewhere else in the same song: a quick dip, so it doesn't click.
        dipping = true;
        entry.track.fadeTo(0, 0.18);
        entry.timer = setTimeout(() => {
          dipping = false;
          entry.track.time = seconds;
          start(0.18);
        }, 180);
        return;
      }
      entry.track.time = seconds;
      start(blend, blend !== undefined);
    },
    state: (id) => entries[id]?.track.state ?? 'failed',
    heard: (id) => (on && !hidden && current === id ? entries[id].track.time : null),
    setOn(value) {
      if (value === on) return;
      on = value;
      if (on) start();
      else stop(active(), OFF_FADE);
    },
    setHidden(value) {
      hidden = value;
      if (!hidden) return start(OFF_FADE);
      for (const entry of Object.values(entries)) {
        clearTimeout(entry.timer);
        entry.track.pause();
      }
    },
    now: () => (current === null ? null : { id: current, track: entries[current].track }),
  };
}
