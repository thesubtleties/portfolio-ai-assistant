import { gsap } from 'gsap';
import { opening } from './opening';
import { el, group, paintGrain } from './paper';
import type { Scene, SceneFactory, View } from './scene';

/**
 * The sets. The first page has its own. After that there is one set per song,
 * by its name in songs.ts. A song without one is just words on color.
 */
const SETS: Record<string, SceneFactory> = { opening };

export interface Theater {
  show(index: number, finished: boolean): void;
}

export function createTheater(root: HTMLElement, { reduced }: { reduced: boolean }): Theater {
  const holder = root.querySelector<HTMLElement>('[data-theater]');
  const moments = [...root.querySelectorAll<HTMLElement>('.moment')];
  if (!holder) return { show() {} };

  const svg = el('svg', { viewBox: '0 0 1600 900', preserveAspectRatio: 'xMidYMax slice' }, holder);
  const grain = document.createElement('canvas');
  holder.append(grain);
  paintGrain(grain);

  let current: { name: string; scene: Scene; stage: SVGGElement; index: number } | null = null;

  const view = (): View => ({
    half: window.innerWidth / Math.max(window.innerWidth / 1600, window.innerHeight / 900) / 2,
    tall: window.innerHeight > window.innerWidth * 1.15,
  });

  const raise = (name: string, index: number, finished: boolean) => {
    const stage = group(svg);
    const words = moments[index].querySelector<HTMLElement>('.words')!;
    const scene = SETS[name](stage, view(), words);
    current = { name, scene, stage, index };
    scene.enter(finished || reduced);
  };

  const show = (index: number, finished: boolean) => {
    const moment = moments[index];
    const name = moment.classList.contains('opening') ? 'opening' : (moment.dataset.song ?? '');
    if (current?.name !== name) {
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
    }
    if (current) current.index = index;
    current?.scene.page?.(moment.dataset.id ?? '', finished || reduced);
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
      paintGrain(grain);
      if (!current) return;
      const { name, scene, stage, index } = current;
      scene.destroy();
      stage.remove();
      raise(name, index, true);
      current?.scene.page?.(moments[index].dataset.id ?? '', true);
    }, 200);
  });

  root.dataset.staged = 'true';
  return { show };
}
