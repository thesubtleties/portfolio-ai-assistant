/** The part of the drawing this screen can see. The drawing is 1600 by 900, or up to 2160 wide on very wide screens. */
export interface View {
  /** Visible width on each side of the center, which is at x = 800. */
  half: number;
  /** Phones held upright. */
  tall: boolean;
}

/** A page of the story, as the set sees it. */
export interface Page {
  id: string;
  text: string;
}

/** One set in the show. */
export interface Scene {
  /** Bring it in, or just place it when `finished` (going back, less motion). */
  enter(finished: boolean): void;
  /** Take it away, then call `done`. */
  leave(done: () => void): void;
  /**
   * What happens on stage when a page of the story comes up. With `finished`,
   * go straight to how things look once it has happened.
   */
  page?(page: Page, finished: boolean): void;
  /** Skip ahead to this many seconds into what's happening now, for a set that was just rebuilt. */
  seek?(seconds: number): void;
  /** Stop everything at once. */
  destroy(): void;
}

export type SceneFactory = (stage: SVGGElement, view: View, words: HTMLElement) => Scene;
