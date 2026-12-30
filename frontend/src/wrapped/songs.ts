// The music for /2026. Times are in seconds.
// To swap a song: put the file in public/audio/ and change its line here.
// The files stay out of git. A missing one just leaves its chapters silent.

export interface Song {
  file: string;
  /** Where it comes in the first time. After that it resumes where it left off. */
  start: number;
  /** Go back to the first time on reaching the second. */
  loop?: [from: number, to: number];
  /** 0 to 1. Set so the songs sound equally loud. */
  volume: number;
  /** Seconds to fade in and out. */
  fade: number;
}

export const songs: Record<string, Song> = {
  // Quiet part only, so lingering never gives away the ending.
  opening: { file: 'shooting-stars.m4a', start: 0, loop: [0, 88], volume: 0.65, fade: 3 },
  nashville: { file: 'glorious.m4a', start: 0, volume: 0.47, fade: 3 },
  august: { file: 'pink-skies.m4a', start: 0, volume: 0.64, fade: 4 },
  mocha: { file: 'parachute.m4a', start: 0, volume: 0.75, fade: 4 },
  home: { file: 'chant.m4a', start: 0, volume: 0.5, fade: 3 },
  // Same recording as the opening, coming in just before it opens up at 2:15.
  finale: { file: 'shooting-stars.m4a', start: 132, volume: 0.65, fade: 2 },
};

/** Which song plays under each chapter. */
export const chapterSongs: Record<string, keyof typeof songs> = {
  opening: 'opening',
  before: 'opening',
  nashville: 'nashville',
  bike: 'nashville',
  august: 'august',
  mocha: 'mocha',
  quiet: 'mocha',
  people: 'home',
  home: 'home',
  building: 'home',
  '2027': 'finale',
  closing: 'finale',
};
