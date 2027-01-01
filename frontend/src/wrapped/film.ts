// Plays the story by itself, in time with the songs. cues.json says when each
// page starts, in seconds of the song it plays over.

/** One stretch of one song, and the pages that go by during it. */
export interface Run {
  song: string;
  /** Where in the song the next run takes over. */
  end: number;
  /** Seconds to blend this song in under the last one, before its first page. */
  lead?: number;
  pages: Record<string, number>;
}

export interface Cue {
  id: string;
  run: number;
  /** Where this page starts, in its song. */
  at: number;
  /** Where it starts from the very beginning. */
  time: number;
}

const SHORTEST = 1.5;

/** Every page in order. A page that has no time yet shares the one before it. */
export function schedule(runs: Run[], ids: string[]): Cue[] {
  const known = new Map<string, { run: number; at: number }>();
  runs.forEach((run, i) => Object.entries(run.pages).forEach(([id, at]) => known.set(id, { run: i, at })));
  const cues: Cue[] = [];
  const places = ids.map((id) => known.get(id));
  ids.forEach((id, i) => {
    let place = places[i];
    if (!place) {
      const before = cues.at(-1) ?? { run: 0, at: Object.values(runs[0]?.pages ?? {})[0] ?? 0 };
      let next = i + 1;
      while (next < ids.length && !places[next]) next++;
      const after = places[next];
      const until = after && after.run === before.run ? after.at : (runs[before.run]?.end ?? before.at);
      place = { run: before.run, at: before.at + (until - before.at) / (next - i + 1) };
    }
    cues.push({ id, ...place, time: 0 });
  });
  const starts: number[] = [];
  let total = 0;
  runs.forEach((run, i) => {
    const first = cues.find((cue) => cue.run === i);
    starts.push(total - (first?.at ?? 0));
    if (first) total += Math.max(0, run.end - first.at);
  });
  for (const cue of cues) cue.time = starts[cue.run] + cue.at;
  return cues;
}

/** Moves one page, and anything it would bump into. `carry` moves everything after it too. */
export function retime(runs: Run[], id: string, to: number, carry = false): Run[] {
  return runs.map((run) => {
    const ids = Object.keys(run.pages);
    const from = ids.indexOf(id);
    if (from < 0) return run;
    const pages = { ...run.pages };
    const before = from > 0 ? pages[ids[from - 1]] + SHORTEST : 0;
    const moved = Math.max(before, to) - pages[id];
    pages[id] += moved;
    for (let i = from + 1; i < ids.length; i++) {
      if (carry) pages[ids[i]] += moved;
      pages[ids[i]] = Math.max(pages[ids[i]], pages[ids[i - 1]] + SHORTEST);
    }
    for (const key of ids) pages[key] = Math.round(pages[key] * 100) / 100;
    return { ...run, pages, end: Math.max(run.end + (carry ? moved : 0), pages[ids[ids.length - 1]] + SHORTEST) };
  });
}

interface FilmOptions {
  ids: string[];
  runs: Run[];
  show(index: number): void;
  /** Play this song from here, blending over this many seconds. */
  cue(song: string, seconds: number, blend?: number): void;
  /** This song is next. Start loading it. */
  ready?(song: string): void;
  /** Where that song really is, or null when it can't be heard. */
  heard(song: string): number | null;
  /** Whether that song is still loading, so it's worth waiting for. */
  loading?(song: string): boolean;
  onState(state: 'playing' | 'paused' | 'done'): void;
}

export interface Film {
  start(index?: number): void;
  pause(): void;
  resume(): void;
  /** Call this often, with the seconds since last time. */
  tick(seconds: number): void;
  /** Get the song back to where the story is, after the sound comes on. */
  resync(): void;
  edit(runs: Run[]): void;
  /** Play from a moment, showing whatever page belongs there. */
  seek(time: number): void;
  /** Stop turning pages, for timing them by hand. */
  hold: boolean;
  readonly runs: Run[];
  readonly cues: Cue[];
  readonly index: number;
  /** Where we are in the song. */
  readonly at: number;
  readonly state: 'idle' | 'playing' | 'paused' | 'done';
}

/** How long to wait for a song to get going before carrying on without it. */
const PATIENCE = 2.5;
/** And for one that's still coming in over a slow connection. */
const LOADING_PATIENCE = 12;

export function createFilm({ ids, runs, show, cue, ready, heard, loading, onState }: FilmOptions): Film {
  let cues = schedule(runs, ids);
  let state: Film['state'] = 'idle';
  let index = 0;
  let run = 0;
  let at = 0; // in the song
  let waited = 0;
  let waiting = false;
  let lastHeard = -1;
  let stuck = 0;
  let apart = 0;
  let hold = false;
  let blending = -1; // the run whose song is already coming in

  const set = (next: 'playing' | 'paused' | 'done') => {
    state = next;
    onState(next);
  };
  const play = (from: number) => {
    at = from;
    waited = 0;
    stuck = 0;
    lastHeard = -1;
    waiting = true;
    blending = -1;
    cue(runs[run].song, from);
    if (runs[run + 1]) ready?.(runs[run + 1].song);
  };
  const turn = (to: number) => {
    index = to;
    const next = cues[to];
    if (next.run !== run) {
      run = next.run;
      if (blending === run) {
        // It's already playing underneath, so just follow it from here.
        at = next.at;
        lastHeard = -1;
        stuck = 0;
        blending = -1;
        if (runs[run + 1]) ready?.(runs[run + 1].song);
      } else play(next.at);
    }
    show(to);
  };

  return {
    start(from = 1) {
      index = from;
      run = cues[from].run;
      play(cues[from].at);
      set('playing'); // first, so showing the page doesn't pick a song of its own
      show(from);
    },
    pause() {
      if (state === 'playing') set('paused');
    },
    resume() {
      if (state === 'paused') set('playing');
    },
    resync() {
      if (state === 'playing' || state === 'paused') play(at);
    },
    tick(seconds) {
      if (state !== 'playing') return;
      const song = heard(runs[run].song);
      if (waiting) {
        // Let the song catch its breath, so the pages and the music leave together.
        waited += seconds;
        const going = song !== null && Math.abs(song - at) < 1 && lastHeard >= 0 && song > lastHeard;
        if (song !== null) lastHeard = song;
        if (song !== null && !going && waited < (loading?.(runs[run].song) ? LOADING_PATIENCE : PATIENCE)) return;
        waiting = false;
        waited = 0;
      }
      stuck = song !== null && song > lastHeard ? 0 : stuck + seconds;
      if (song !== null) lastHeard = song;
      if (song !== null && stuck > 0.25 && loading?.(runs[run].song) && waited < LOADING_PATIENCE) {
        waited += seconds; // the song ran out of road, so wait for it, like any video would
        return;
      }
      if (song !== null && stuck < 0.6 && Math.abs(song - at) < 2) {
        at = song;
        waited = 0;
        apart = 0;
      } else {
        at += seconds;
        // It came in late and is playing somewhere else. Bring it back to where the story is.
        apart = song !== null && stuck === 0 && blending < 0 ? apart + seconds : 0;
        if (apart > 1) {
          apart = 0;
          play(at);
        }
      }

      const next = cues[index + 1];
      if (!next) return set('done');
      if (hold) return;
      const lead = next.run === run ? 0 : (runs[next.run].lead ?? 0);
      if (lead && blending !== next.run && at >= runs[run].end - lead) {
        blending = next.run;
        cue(runs[next.run].song, next.at - (runs[run].end - at), lead * 0.8);
      }
      if (next.run === run ? at >= next.at : at >= runs[run].end) turn(index + 1);
      if (index === cues.length - 1) set('done');
    },
    edit(changed) {
      runs = changed;
      cues = schedule(runs, ids);
    },
    seek(time) {
      let to = 1;
      while (to < cues.length - 1 && cues[to + 1].time <= time) to++;
      index = to;
      run = cues[to].run;
      play(Math.max(0, cues[to].at + time - cues[to].time));
      set('playing');
      show(to);
    },
    get hold() {
      return hold;
    },
    set hold(value) {
      hold = value;
    },
    get runs() {
      return runs;
    },
    get cues() {
      return cues;
    },
    get index() {
      return index;
    },
    get at() {
      return at;
    },
    get state() {
      return state;
    },
  };
}
