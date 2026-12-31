import { gsap } from 'gsap';
import { direct, recolor, sway, type Act } from './direct';
import { computer } from './house';
import { circle, el, group, hang, reseed, star } from './paper';
import { bar, box, card, small, tree } from './props';
import type { SceneFactory } from './scene';

/** His chair, with the red sweater from dinner over the back. */
function chair(g: Element): void {
  const wood = '#6A4B3C';
  for (const x of [-22, 22]) {
    small(bar([x, 0], [x * 0.92, -48], 7), wood, g);
    small(bar([x, -50], [x * 1.08, -118], 7), wood, g);
  }
  small(bar([-24, -78], [24, -78], 6), wood, g);
  small(box(-29, -56, 58, 10, 3), '#7B5A48', g);
  const sweater = group(g, 'sweater');
  small('M-28-118C-42-112-47-84-43-54L-31-53C-32-78-29-96-24-108Z', '#7F2A2F', sweater);
  small('M28-118C42-112 46-88 41-60L30-59C31-80 29-96 24-108Z', '#7F2A2F', sweater);
  small('M-31-119C-14-126 14-126 31-119L32-70C14-64-14-64-32-70Z', '#8E2F33', sweater);
  el('path', {
    d: 'M-13-122Q0-114 13-122M-30-76Q0-69 30-76M-10-108Q-14-92-11-80M12-106Q15-94 12-82', stroke: '#5F1F25',
    'stroke-width': 2, fill: 'none', 'stroke-linecap': 'round',
  }, sweater);
}

/** Dick's computer, on a hill, while the sun goes down. Almost nothing moves. */
export const hill: SceneFactory = (stage, { half, tall }) => {
  reseed(31);
  const loops: gsap.core.Animation[] = [];
  const all = (selector: string) => stage.querySelectorAll(selector);
  const ground = (className: string, transform = '') => group(group(stage, 'ground', transform), className);

  const { drop, piece } = hang(stage, 800, 480);
  drop.classList.add('sun');
  ([[322, '#B2646C'], [236, '#C27468'], [162, '#D68C68']] as const).forEach(([r, color], i) =>
    card(circle(0, 0, r), color, group(piece, `halo-${i}`))
  );
  card(circle(0, 0, 92), '#F8D690', piece, { step: 9 });

  // Kept below the words, and clear of the dates.
  const stars: Array<[side: number, y: number, size: number]> = tall
    ? [[-0.8, 330, 13], [-0.45, 420, 9], [-0.1, 350, 11], [0.3, 430, 8], [0.6, 340, 13], [0.88, 415, 9]]
    : [[-0.72, 310, 13], [-0.5, 400, 9], [-0.24, 345, 11], [-0.08, 435, 8], [0.12, 420, 9], [0.26, 340, 13], [0.46, 425, 9], [0.7, 320, 12]];
  for (const [side, y, size] of stars) {
    const hung = hang(stage, 800 + side * half, y);
    hung.drop.classList.add('star');
    small(star(size, 0.32, 4), '#F6E7C4', hung.piece);
  }

  card('M-80 700C200 640 420 690 700 680S1200 610 1680 690V960H-80Z', '#8E4A60', ground('far'), { step: 18 });
  card('M-80 850C260 800 520 742 800 742S1340 800 1680 850V960H-80Z', '#3B2440', ground('near'), { step: 18 });
  // The light from his screen, on the hill behind and then on everything near it.
  const defs = el('defs', {}, stage);
  const warm = el('radialGradient', { id: 'screen-light' }, defs);
  for (const [offset, alpha] of [[0, 1], [0.45, 0.45], [1, 0]]) el('stop', { offset, 'stop-color': '#FFC46E', 'stop-opacity': alpha }, warm);
  const light = (opacity: string, cx: number, cy: number, rx: number, ry: number) =>
    el('ellipse', { cx, cy, rx, ry, fill: 'url(#screen-light)', opacity: 0, class: `light ${opacity}` }, group(stage, 'ground'));
  light('behind', 760, 660, 330, 220);

  tree(ground('shade'), 1024, 774, 1.75, 'round', '#35503F');
  computer(ground('desk', 'translate(808 672) scale(.86)'));
  chair(ground('chair', 'translate(664 766) scale(.92)'));
  light('over', 726, 668, 210, 150);

  gsap.set(all('.star'), { y: -1300 });
  gsap.set(all('.sway > path:first-child'), { opacity: 0.45 });

  const acts: Act[] = [
    [/always my/i, (tl) => {
      tl.to(all('.sun'), { y: 150, duration: 6, ease: 'sine.inOut' }, 0);
      recolor(tl, all('.halo-0'), '#6B3C5A', 0, 5);
      recolor(tl, all('.halo-1'), '#8A4C60', 0, 5);
      recolor(tl, all('.halo-2'), '#AE6660', 0, 5);
      recolor(tl, all('.far'), '#5E3353', 0, 5);
      recolor(tl, all('.near'), '#2A1A34', 0, 5);
      recolor(tl, all('.sweater'), '#7A2A35', 0, 5);
    }],
    [/my career/i, (tl) => {
      tl.to(all('.glow'), { opacity: 0.42, duration: 4, ease: 'sine.inOut' }, 0.8);
    }],
    [/twilight/i, (tl) => {
      tl.to(all('.sun'), { y: 640, duration: 6.5, ease: 'sine.in' }, 0)
        .to(all('.sun .sway > path:first-child'), { opacity: 0, duration: 2.5 }, 2.5);
      recolor(tl, all('.far'), '#22304A', 1.5, 5);
      recolor(tl, all('.near'), '#0E1524', 1.5, 5);
      recolor(tl, all('.shade'), '#22363A', 1.5, 5);
      recolor(tl, all('.sweater'), '#5E2634', 1.5, 5);
    }],
    [/forever be grateful/i, (tl) => {
      // The stars come down and it all goes still. Then his screen lights up his
      // chair, just before the dates are written.
      const lit = 6;
      tl.to(all('.star'), { y: 0, duration: 2.8, stagger: 0.28, ease: 'power3.out' }, 0.8)
        .to(all('.glow'), { opacity: 0.86, duration: 3.2, ease: 'sine.inOut' }, lit)
        .to(all('.light.behind'), { opacity: 0.5, duration: 3.4, ease: 'sine.inOut' }, lit)
        .to(all('.light.over'), { opacity: 0.3, duration: 3.4, ease: 'sine.inOut' }, lit);
      recolor(tl, all('.sweater'), '#9A3436', lit, 3.4);
      recolor(tl, all('.far'), '#18233A', lit, 3.4);
      recolor(tl, all('.near'), '#0A101B', lit, 3.4);
      recolor(tl, all('.shade'), '#18272B', lit, 3.4);
    }],
  ];

  // No falling, no bounce. It parts slowly, and his light goes with him.
  const exit = () => {
    const slow = { duration: 3.6, ease: 'sine.inOut' };
    return gsap.timeline()
      .to(all('.desk, .chair, .light, .near'), { x: -1900, ...slow }, 0)
      .to(all('.shade, .far'), { x: 1900, ...slow }, 0)
      .to(all('.sun'), { opacity: 0, duration: 2, ease: 'sine.inOut' }, 0)
      .to(all('.star'), { y: '-=1300', duration: 3.4, stagger: 0.06, ease: 'sine.in' }, 0);
  };

  return direct(stage, {
    loops,
    acts,
    exit,
    idle: () => {
      sway(stage, loops, 0.45);
      loops.push(gsap.to(all('.cursor'), { opacity: 0, duration: 0.01, repeat: -1, yoyo: true, repeatDelay: 0.62 }));
    },
    arrive: () =>
      gsap.timeline({ delay: 1.2 })
        .from(all('.sun'), { y: -1100, duration: 2.6, ease: 'power3.out' }, 0)
        .from(all('.far'), { y: 420, duration: 1.9, ease: 'power3.out' }, 0.4)
        .from(all('.near'), { y: 360, duration: 1.9, ease: 'power3.out' }, 0.7)
        .from(all('.shade'), { y: 460, duration: 1.9, ease: 'power3.out' }, 1)
        .from(all('.desk'), { y: 440, duration: 2, ease: 'power3.out' }, 1.3)
        .from(all('.chair'), { y: 440, duration: 2, ease: 'power3.out' }, 1.6),
  });
};
