import { gsap } from 'gsap';
import { mix } from './paper';
import { strike } from './props';
import type { Scene } from './scene';

/** Found by a word on the page, so pages can move around freely. */
export type Act = [word: RegExp, play: (timeline: gsap.core.Timeline, finished: boolean) => void];

interface Direction {
  /** Anything that repeats goes in here, so it can be stopped. */
  loops: gsap.core.Animation[];
  /** How the set comes in. */
  arrive: () => gsap.core.Timeline;
  /** Small movement that never stops, like things swaying on strings. */
  idle?: () => void;
  /** How it goes, if falling away would be wrong. */
  exit?: () => gsap.core.Timeline;
  acts: Act[];
}

/** True while a rebuilt set is catching up, so one-time things like fireworks can sit it out. */
export const catchingUp = { now: false };

export const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Runs a set: brings it in, plays each page's act, and clears it away. */
export function direct(stage: SVGGElement, { loops, arrive, idle, exit, acts }: Direction): Scene {
  let intro: gsap.core.Timeline | null = null;
  let act: gsap.core.Timeline | null = null;
  const stop = () => {
    intro?.kill();
    act?.kill();
    loops.splice(0).forEach((loop) => loop.kill());
  };
  return {
    enter(finished) {
      if (!calm()) idle?.();
      if (!finished) intro = arrive();
    },
    page({ text }, finished) {
      intro?.progress(1);
      act?.progress(1);
      act = gsap.timeline();
      for (const [word, play] of acts) if (word.test(text)) play(act, finished);
      if (finished) act.progress(1);
    },
    seek(seconds) {
      const playing = act ?? intro;
      if (!playing) return;
      catchingUp.now = true;
      playing.time(Math.min(playing.duration(), Math.max(0, seconds - playing.delay())), false);
      catchingUp.now = false;
    },
    leave(done) {
      stop();
      (exit ? exit() : strike(stage)).eventCallback('onComplete', done);
    },
    destroy: stop,
  };
}

/** Everything hanging on a string drifts a little. */
export function sway(stage: Element, loops: gsap.core.Animation[], degrees = 1.2): void {
  stage.querySelectorAll('.sway').forEach((piece, i) => {
    loops.push(gsap.fromTo(piece,
      { attr: { transform: `rotate(${-degrees} 0 -900)` } },
      { attr: { transform: `rotate(${degrees} 0 -900)` }, duration: 3 + (i % 5) * 0.4, repeat: -1, yoyo: true, ease: 'sine.inOut' }
    ));
  });
}

/** Turns paper another color, highlight and all. */
export function recolor(tl: gsap.core.Timeline, pieces: Iterable<Element>, color: string, at: number, duration = 1.8): void {
  const find = (selector: string) => [...pieces].flatMap((piece) => [...piece.querySelectorAll(selector)]);
  tl.to(find('.fill'), { attr: { fill: color }, duration, ease: 'sine.inOut' }, at)
    .to(find('.edge'), { attr: { fill: mix(color, '#ffffff', 0.22) }, duration, ease: 'sine.inOut' }, at);
}
