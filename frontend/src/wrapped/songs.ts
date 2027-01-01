// The music for /2026, by the names used in story.md. Times are in seconds.
// To swap a song: put the file in public/audio/ and change its line here.
// The files stay out of git. A missing one just leaves its pages silent.

export interface Song {
  file: string;
  /** The file may hold only part of the song. This is where that part begins, so times here and in cues.json are always the real song's. */
  from?: number;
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
  // Stops just short of 2:16, where it opens up, so lingering never gives away the ending.
  'shooting stars quiet': { file: 'shooting-stars.m4a', start: 0, loop: [0, 126], volume: 0.65, fade: 3 },
  glorious: { file: 'glorious.m4a', from: 14, start: 18.4, loop: [18.4, 96], volume: 0.47, fade: 3 },
  'pink skies': { file: 'pink-skies.m4a', start: 0, loop: [0, 124], volume: 0.64, fade: 4 },
  parachute: { file: 'parachute.m4a', start: 0, loop: [0, 119], volume: 0.75, fade: 4 },
  chant: { file: 'chant.m4a', start: 0, loop: [0, 214], volume: 0.5, fade: 3 },
  // Same recording as the opening. It opens up at 2:16, so this leaves room to get there.
  'shooting stars big': { file: 'shooting-stars.m4a', start: 34, volume: 0.65, fade: 2 },
  // And once more, so the second party can come in underneath the end of the first.
  'shooting stars again': { file: 'shooting-stars.m4a', start: 34, volume: 0.65, fade: 2 },
};
