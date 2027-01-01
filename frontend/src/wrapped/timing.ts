export interface Timing {
  /** Seconds between words. */
  stagger: number;
  /** Seconds one word takes to appear. */
  word: number;
  /** Seconds one (beat) holds. */
  beat: number;
}

/** When each word on a page starts to appear, given the words and beats per line. */
export function wordStarts(wordsPerLine: number[], beats: number[], timing: Timing): number[] {
  const starts: number[] = [];
  let next = 0;
  wordsPerLine.forEach((count, line) => {
    const held = beats[line] ?? 0;
    if (held > 0) {
      const finished = starts.length ? starts[starts.length - 1] + timing.word : 0;
      next = finished + held * timing.beat;
    }
    for (let i = 0; i < count; i++) {
      starts.push(next);
      next += timing.stagger;
    }
  });
  return starts;
}
