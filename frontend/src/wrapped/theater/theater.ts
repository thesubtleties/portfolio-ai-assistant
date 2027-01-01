import { gsap } from 'gsap';
import { building } from './building';
import { finale, PARTY_GLITTER } from './finale';
import { hill } from './hill';
import { house } from './house';
import { mocha } from './mocha';
import { nashville } from './nashville';
import { opening } from './opening';
import { phoenix } from './phoenix';
import { el, group, paintGrain, warmGlitter } from './paper';
import { trolley } from './trolley';
import type { Page, Scene, SceneFactory, View } from './scene';

/**
 * The sets. The first page has its own. After that there is one set per song,
 * by its name in songs.ts, or one for a single section of a song, as 'song/section'.
 * A song without one is just words on color.
 */
const SETS: Record<string, SceneFactory> = {
  opening,
  'shooting stars quiet': house,
  glorious: nashville,
  'pink skies': hill,
  parachute: mocha,
  'chant/home': phoenix,
  'chant/people': trolley,
  'chant/building': building,
  'shooting stars big': finale,
};

export interface Theater {
  show(index: number, finished: boolean): void;
}

export function createTheater(root: HTMLElement, { reduced }: { reduced: boolean }): Theater {
  const holder = root.querySelector<HTMLElement>('[data-theater]');
  const moments = [...root.querySelectorAll<HTMLElement>('.moment')];
  if (!holder) return { show() {} };

  const svg = el('svg', { preserveAspectRatio: 'xMidYMax slice' }, holder);
  /**
   * The drawing is 1600 by 900 and fills the screen. Screens wider than that see
   * more on each side, up to a point, so they never lose the top.
   */
  let wide = 1600;
  const frame = () => {
    wide = Math.min(2160, Math.max(1600, (900 * window.innerWidth) / window.innerHeight));
    svg.setAttribute('viewBox', `${800 - wide / 2} 0 ${wide} 900`);
  };
  frame();
  const grain = document.createElement('canvas');
  holder.append(grain);
  paintGrain(grain);

  const nameOf = (moment: HTMLElement) => {
    if (moment.classList.contains('opening')) return 'opening';
    const song = moment.dataset.song ?? '';
    const section = `${song}/${(moment.dataset.id ?? '').replace(/-\d+$/, '')}`;
    return section in SETS ? section : song;
  };
  const pageOf = (moment: HTMLElement): Page => ({
    id: moment.dataset.id ?? '',
    text: [...moment.querySelectorAll('.line > .sr-only')].map((line) => line.textContent).join(' '),
  });
  // Words move up to make room wherever there's a set behind them.
  for (const moment of moments) {
    if (nameOf(moment) !== 'opening' && nameOf(moment) in SETS) moment.classList.add('on-stage');
  }

  let current: { name: string; scene: Scene; stage: SVGGElement; index: number } | null = null;
  /** When this page came up, on gsap's clock, or null if it was shown already finished. */
  let since: number | null = null;
  const clock = () => gsap.globalTimeline.time();

  const view = (): View => ({
    half: window.innerWidth / Math.max(window.innerWidth / wide, window.innerHeight / 900) / 2,
    tall: window.innerHeight > window.innerWidth * 1.15,
  });

  /** Builds a set as it should look on this page, and brings it in if this is its first. */
  const raise = (name: string, index: number, finished: boolean, fade = true, into: number | null = null) => {
    const stage = group(svg);
    const words = moments[index].querySelector<HTMLElement>('.words')!;
    const scene = SETS[name](stage, view(), words);
    current = { name, scene, stage, index };
    let first = index;
    while (first > 0 && nameOf(moments[first - 1]) === name) first--;
    const arriving = index === first && !finished && !reduced;
    since = finished || reduced ? null : clock() - (into ?? 0);
    scene.enter(!arriving);
    for (let i = first + 1; i <= index; i++) scene.page?.(pageOf(moments[i]), into === null || i < index);
    if (into !== null) scene.seek?.(into);
    if (!arriving && fade) gsap.from(stage, { opacity: 0, duration: reduced ? 0.6 : 0.9 });
  };

  /** Swaps in a finished copy of the same set, for going back a page. */
  const rewind = (index: number) => {
    const old = current!;
    old.scene.destroy();
    raise(old.name, index, true);
    gsap.delayedCall(0.95, () => old.stage.remove());
  };

  const show = (index: number, finished: boolean) => {
    const name = nameOf(moments[index]);
    if (current?.name === name) {
      if (!current.scene.page) return;
      if (finished) return rewind(index);
      current.index = index;
      since = reduced ? null : clock();
      current.scene.page(pageOf(moments[index]), reduced);
      return;
    }
    if (current) {
      const { scene, stage } = current;
      if (reduced) {
        gsap.to(stage, { opacity: 0, duration: 0.7, onComplete: () => (scene.destroy(), stage.remove()) });
      } else {
        scene.leave(() => stage.remove());
      }
      current = null;
    }
    if (name in SETS) raise(name, index, finished);
    rehearse(index);
  };

  /**
   * Gets slow things ready while nothing much is happening. Never a whole set in
   * the middle of a scene: that takes long enough to make it stutter.
   */
  let readied = false;
  const rehearse = (index: number) => {
    if (current?.name === 'opening') {
      const next = nameOf(moments[index + 1]);
      if (!(next in SETS)) return;
      setTimeout(() => {
        const scratch = group(document.createElementNS('http://www.w3.org/2000/svg', 'svg'));
        SETS[next](scratch, view(), document.createElement('div')).destroy();
      }, 60); // the cover's curtains are still closed
    } else if (!readied && current?.name === 'chant/building') {
      readied = true;
      warmGlitter(PARTY_GLITTER);
    }
  };

  // The set is cut to fit the screen, so cut it again when the screen changes.
  let waiting: ReturnType<typeof setTimeout>;
  let width = window.innerWidth;
  let height = window.innerHeight;
  window.addEventListener('resize', () => {
    clearTimeout(waiting);
    waiting = setTimeout(() => {
      // Phones resize a little whenever their address bar slides away.
      if (width === window.innerWidth && Math.abs(height - window.innerHeight) < 120) return;
      width = window.innerWidth;
      height = window.innerHeight;
      frame();
      paintGrain(grain);
      if (!current) return;
      const { name, scene, stage, index } = current;
      // A paused clock won't even hide what should be hidden, so let it run for a moment.
      const paused = gsap.globalTimeline.paused();
      if (paused) gsap.globalTimeline.paused(false);
      scene.destroy();
      stage.remove();
      // Carry on from the same moment, paused or not.
      const into = since === null || !current.scene.seek ? null : clock() - since;
      raise(name, index, into === null, false, into);
      if (paused) gsap.globalTimeline.paused(true);
    }, 200);
  });

  root.dataset.staged = 'true';
  return { show };
}
