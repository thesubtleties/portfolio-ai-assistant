/** The part of the drawing this screen can see. The drawing is 1600 by 900. */
export interface View {
  /** Visible width on each side of the center, which is at x = 800. */
  half: number;
  /** Phones held upright. */
  tall: boolean;
}

/** One set in the show. */
export interface Scene {
  /** Bring it in, or just place it when `finished` (going back, less motion). */
  enter(finished: boolean): void;
  /** Take it away, then call `done`. */
  leave(done: () => void): void;
  /** What happens on stage when a page of the story comes up. */
  page?(id: string, finished: boolean): void;
  /** Stop everything at once. */
  destroy(): void;
}

export type SceneFactory = (stage: SVGGElement, view: View, words: HTMLElement) => Scene;
