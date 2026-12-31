import { gsap } from 'gsap';
import { INK, type Ink } from './look';
import { wordStarts } from './timing';

export interface Stage {
  /** Moment ids, in order. */
  ids: string[];
  /** Whether this moment has a (beat) in it. */
  holds(index: number): boolean;
  show(index: number, written: boolean, onWritten: () => void): void;
  /** Hurry the words that are still coming in. */
  finish(): void;
}

// Seconds, before each moment's own pace is applied.
const LEAVE = 0.7;
const BREATH = 0.25;
const MELT = 1.4;
const WORD = 0.7;
const STAGGER = 0.09;
const BEAT = 1.2;
const DRIFT = 14; // px
const HURRY = 5;
const PEN = { before: 1.1, stroke: 0.17, lift: 0.02 };

export function createStage(root: HTMLElement, { reduced }: { reduced: boolean }): Stage {
  const moments = gsap.utils.toArray<HTMLElement>('.moment', root);
  const announcer = root.querySelector<HTMLElement>('[data-announce]');
  const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  let timeline: gsap.core.Timeline | null = null;
  let currentBg = '';

  moments.forEach((moment) => (moment.inert = true));

  const describe = (moment: HTMLElement) =>
    [...moment.querySelectorAll('.line > .sr-only')].map((el) => el.textContent).join(' ');

  const holds = (index: number) =>
    Number(moments[index].dataset.hold) > 0 ||
    [...moments[index].querySelectorAll<HTMLElement>('.line')].some(
      (line) => Number(line.dataset.beats) > 0
    );

  return {
    ids: moments.map((moment) => moment.dataset.id ?? ''),
    holds,

    show(index, written, onWritten) {
      timeline?.kill();
      const moment = moments[index];
      const { bg = INK.light, ink = 'dark', id = '' } = moment.dataset;
      const pace = reduced ? 1 : Number(moment.dataset.pace ?? 1);
      const words = [...moment.querySelectorAll('.word')];
      const vanishing = [...moment.querySelectorAll('.vanish')];
      const extras = [...moment.querySelectorAll('.extra')];
      const leaving = moments.filter(
        (other) => other !== moment && Number(gsap.getProperty(other, 'opacity')) > 0
      );

      root.dataset.active = id;
      root.dataset.settled = 'false';
      root.dataset.holding = String(!written && holds(index));
      moments.forEach((other) => (other.inert = other !== moment));
      if (announcer) announcer.textContent = describe(moment);

      const tint = () => {
        root.style.setProperty('--ink', INK[ink as Ink]);
        themeColor?.setAttribute('content', bg);
      };

      const tl = gsap.timeline();
      timeline = tl;

      if (leaving.length) {
        tl.to(leaving, { autoAlpha: 0, duration: LEAVE, ease: 'power1.in' });
      }

      if (bg !== currentBg) {
        const first = currentBg === '';
        currentBg = bg;
        const melt = first ? 0 : MELT * pace;
        if (!first) tl.to({}, { duration: BREATH });
        tl.call(tint);
        tl.to(root, { backgroundColor: bg, duration: melt, ease: 'sine.inOut' });
      } else {
        // An interrupted melt may have left the colors partway.
        tl.call(tint);
        tl.to(root, { backgroundColor: bg, duration: 0.4 });
      }

      const settle = () => {
        tl.timeScale(1);
        root.dataset.settled = 'true';
        root.dataset.holding = 'false';
        onWritten();
      };

      // The cover arrives all at once, on its ticket.
      const pen = [...moment.querySelectorAll<SVGPathElement>('.handwriting path')];
      if (written || moment.classList.contains('opening')) {
        tl.set(pen, { opacity: 1, strokeDashoffset: 0 });
        tl.set(words, { opacity: 1, y: 0 });
        tl.set(vanishing, { opacity: 0 });
        tl.set(extras, { autoAlpha: 1 });
        tl.to(moment, { autoAlpha: 1, duration: LEAVE, ease: 'power1.out' });
        tl.call(settle);
        return;
      }

      tl.set(words, { opacity: 0, y: reduced ? 0 : DRIFT });
      tl.set(extras, { autoAlpha: 0 });
      tl.set(pen, { opacity: 0, strokeDasharray: '1 2', strokeDashoffset: 1 });
      tl.set(moment, { autoAlpha: 1 });
      if (words.length) {
        const lines = [...moment.querySelectorAll<HTMLElement>('.line')];
        const starts = wordStarts(
          lines.map((line) => line.querySelectorAll('.word').length),
          lines.map((line) => Number(line.dataset.beats)),
          { stagger: reduced ? 0 : STAGGER * pace, word: WORD * pace, beat: BEAT * pace }
        );
        tl.to(words, {
          opacity: 1,
          y: 0,
          duration: WORD * pace,
          stagger: (i: number) => starts[i],
          ease: 'power2.out',
        });
      }
      if (pen.length) {
        // One stroke at a time, after its beat.
        const beats = Number(pen[0].closest<HTMLElement>('.line')?.dataset.beats ?? 0);
        tl.addLabel('pen', `+=${beats * BEAT * pace + PEN.before}`);
        let at = 0;
        for (const stroke of pen) {
          const duration = reduced ? 0.01 : Math.max(0.08, (stroke.getTotalLength() / 190) * PEN.stroke);
          tl.set(stroke, { opacity: 1 }, `pen+=${at}`)
            .to(stroke, { strokeDashoffset: 0, duration, ease: 'sine.inOut' }, `pen+=${at}`);
          at += duration + PEN.lift;
        }
      }
      const hold = Number(moment.dataset.hold ?? 0);
      if (hold > 0 && !reduced) tl.to({}, { duration: hold * BEAT * pace });
      if (extras.length) tl.to(extras, { autoAlpha: 1, duration: 0.8 }, '-=0.2');
      tl.call(settle);
      if (vanishing.length) {
        tl.to(vanishing, { opacity: 0, duration: 2.4, ease: 'sine.inOut' }, '+=1.6');
      }
    },

    finish() {
      timeline?.timeScale(HURRY);
    },
  };
}
