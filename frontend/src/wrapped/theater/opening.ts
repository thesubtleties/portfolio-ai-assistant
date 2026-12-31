import { gsap } from 'gsap';
import { DIGITS } from './digits';
import {
  addGlitter, between, circle, cut, el, fan, glitter, group, hang, mix, paper, random, reseed, shadow, star,
} from './paper';
import type { SceneFactory } from './scene';
import { printTicket } from './ticket';

type Decoration = [kind: 'fan' | 'star', side: number, y: number, size: number, glitter: 'gold' | 'silver'];

// `side` runs from -1 at the left edge of the screen to 1 at the right.
const WIDE: Decoration[] = [
  ['fan', -0.63, 610, 84, 'silver'], ['fan', 0.64, 640, 70, 'gold'],
  ['fan', -0.42, 735, 46, 'gold'], ['fan', 0.43, 745, 40, 'silver'],
  ['star', -0.72, 190, 34, 'silver'], ['star', 0.72, 180, 38, 'gold'],
  ['star', -0.41, 132, 24, 'gold'], ['star', 0.4, 128, 26, 'silver'],
  ['star', 0, 140, 30, 'silver'], ['star', -0.2, 150, 18, 'gold'], ['star', 0.2, 160, 18, 'gold'],
  ['star', -0.77, 480, 22, 'gold'], ['star', 0.77, 470, 26, 'silver'],
  ['star', -0.3, 640, 20, 'silver'], ['star', 0.31, 628, 22, 'gold'],
];
const TALL: Decoration[] = [
  ['star', -0.6, 128, 24, 'silver'], ['star', 0.66, 112, 28, 'gold'], ['star', 0.04, 120, 18, 'silver'],
  ['fan', -0.6, 822, 38, 'gold'], ['fan', 0.58, 806, 46, 'silver'],
  ['star', 0.78, 600, 20, 'gold'], ['star', -0.8, 585, 18, 'silver'],
];
const FAN_PAPER: Record<'gold' | 'silver', [string, string]> = {
  gold: ['#F7EBCB', '#E8D3A0'],
  silver: ['#F6F6F4', '#D9DCDE'],
};

/** White paper curtains open on 2026 in gold glitter, with New Year's decorations on strings. */
export const opening: SceneFactory = (stage, { half, tall }, ticket) => {
  reseed(5);
  addGlitter(stage);
  const stopWatching = printTicket(ticket);
  const loops: gsap.core.Animation[] = [];
  let intro: gsap.core.Timeline | null = null;

  const light = el('radialGradient', { id: 'wall-light', cx: '50%', cy: '38%', r: '70%' }, el('defs', {}, stage));
  for (const [offset, color] of [['0', '#FFFDF7'], ['.55', '#F5F1E8'], ['1', '#DDD6C8']]) {
    el('stop', { offset, 'stop-color': color }, light);
  }
  const wall = el('rect', { x: -400, y: -900, width: 2400, height: 2400, fill: 'url(#wall-light)' }, stage);

  for (const [kind, side, y, size, shine] of tall ? TALL : WIDE) {
    const { drop, piece } = hang(stage, 800 + side * half, y);
    drop.classList.add('decoration');
    if (kind === 'fan') fan(piece, size, ...FAN_PAPER[shine], shine);
    else glitter(cut(star(size), 7, 0.4), shine, piece);
  }

  // The numbers: gold glitter on white card, each on two strings.
  const edge = tall ? 26 : Math.max(60, half * 0.17);
  const room = (half - edge) * 2;
  const scale = tall ? Math.min(1, (room * 0.4) / 170) : Math.min(1.34, (room * 0.8) / 740);
  const gap = 16 * scale;
  // The lower row is drawn first, so its strings pass behind the upper one.
  const rows = tall
    ? [{ text: '26', y: 338 + 252 * scale }, { text: '20', y: 338 }]
    : [{ text: '2026', y: 478 }];
  for (const row of rows) {
    const letters = [...row.text];
    const total = letters.reduce((sum, c) => sum + DIGITS[c].w * scale, 0) + gap * (letters.length - 1);
    let x = 800 - total / 2;
    letters.forEach((letter, i) => {
      const { d, w } = DIGITS[letter];
      const width = w * scale;
      const nudge = tall ? [-4, 8][i] : [0, 14, -8, 10][i];
      const { drop, piece } = hang(stage, x + width / 2, row.y + nudge, [
        [-width * 0.24, -190 * scale], [width * 0.24, -190 * scale],
      ]);
      drop.classList.add('number');
      const card = group(piece, '', `scale(${scale}) translate(${-w / 2} 0)`);
      const shape = cut(d, 8, 0.5);
      shadow(shape, card, 1.1);
      el('path', { d: shape, fill: '#FFFDF8', stroke: '#FFFDF8', 'stroke-width': 17, 'stroke-linejoin': 'round' }, card);
      glitter(shape, 'gold', card, 0.12);
      x += width + gap;
    });
  }

  const valance = group(stage);
  const swags = tall ? 4 : 9;
  const swag = (half * 2 + 80) / swags;
  for (const [color, depth, offset] of [['#E9E4DA', tall ? 66 : 92, 0.5], ['#FBF9F4', tall ? 46 : 66, 0]] as const) {
    for (let i = -1; i <= swags; i++) {
      const x = 800 - half - 40 + (i + offset) * swag;
      paper(
        `M${x - 6} -140H${x + swag + 6}V6C${x + swag * 0.75} ${depth * 1.25} ${x + swag * 0.25} ${depth * 1.25} ${x - 6} 6Z`,
        color, valance, { step: 16, shadowSize: 0.7 }
      );
    }
  }

  const floor = group(stage);
  paper('M-500 866L-100 868C300 850 900 862 1700 852L2100 856V1000H-500Z', '#EAE4D8', floor, { step: 26 });
  for (let i = 0; i < 150; i++) {
    const pick = random();
    const size = between(3, 7);
    el('path', {
      d: pick > 0.5 ? star(size, 0.45) : circle(0, 0, size * 0.6),
      fill: pick > 0.72 ? 'url(#gold-0)' : pick > 0.44 ? 'url(#silver-0)' : '#fff',
      transform: `translate(${800 + between(-1.05, 1.05) * half} ${between(862, 896)}) rotate(${between(0, 180)}) scale(1 .6)`,
    }, floor);
  }

  // Each curtain covers half the screen when closed.
  const curtain = (side: 'left' | 'right') => {
    const place = side === 'left' ? `translate(${800 - half} 0)` : `translate(${800 + half} 0) scale(-1 1)`;
    const cloth = group(group(stage, '', place));
    const width = half + 60;
    const folds = 11;
    for (let i = folds - 1; i >= 0; i--) {
      const x = -60 + (i * width) / folds;
      const end = x + width / folds + 26;
      paper(
        `M${x} -60H${end}C${end + 8} 300 ${end - 10} 600 ${end + 4} 930H${x - 6}C${x + 8} 600 ${x - 8} 300 ${x} -60Z`,
        mix('#FBF9F4', '#DAD4C8', (i % 2) * 0.55 + i * 0.02), cloth, { step: 26, shadowSize: 0.9 }
      );
    }
    return cloth;
  };
  const curtains = [curtain('left'), curtain('right')];
  const open = -(half + 26 - edge);

  const decorations = stage.querySelectorAll('.decoration');
  const numbers = stage.querySelectorAll('.number');
  const glints = group(stage);

  /** Little sparks that wander over the glitter. */
  const glint = (spark: SVGElement) => {
    const shines = stage.querySelectorAll<SVGPathElement>('.shine-1');
    const host = shines[Math.floor(Math.random() * shines.length)];
    const from = host.getScreenCTM();
    const to = stage.getScreenCTM();
    if (!from || !to) return;
    const point = host
      .getPointAtLength(Math.random() * host.getTotalLength())
      .matrixTransform(to.inverse().multiply(from));
    gsap.set(spark, { x: point.x, y: point.y, scale: 0, rotation: 0, opacity: 1 });
    loops.push(gsap.to(spark, {
      scale: 0.6 + Math.random() * 0.9, rotation: 45, duration: 0.35, yoyo: true, repeat: 1, ease: 'sine.inOut',
      onComplete: () => {
        loops.splice(0, loops.length, ...loops.filter((loop) => loop.isActive() || loop.repeat() === -1));
        loops.push(gsap.delayedCall(0.3 + Math.random() * 1.6, glint, [spark]));
      },
    }));
  };

  const comeAlive = () => {
    stage.querySelectorAll('.sway').forEach((piece, i) => {
      loops.push(gsap.fromTo(piece,
        { attr: { transform: 'rotate(-0.8 0 -900)' } },
        { attr: { transform: 'rotate(0.8 0 -900)' }, duration: 2.6 + (i % 4) * 0.5, repeat: -1, yoyo: true, ease: 'sine.inOut' }
      ).time(i * 0.7));
    });
    for (const i of [1, 2, 3]) {
      loops.push(gsap.to(stage.querySelectorAll(`.shine-${i}`), {
        opacity: 1, duration: 0.55 + i * 0.17, repeat: -1, yoyo: true, ease: 'sine.inOut', delay: i * 0.3,
      }));
    }
    for (let i = 0; i < 14; i++) {
      const spark = el('path', { d: star(13, 0.12, 4), fill: '#fff', opacity: 0 }, glints);
      loops.push(gsap.delayedCall(3 + Math.random() * 2, glint, [spark]));
    }
  };

  const stop = () => {
    stopWatching();
    intro?.kill();
    loops.splice(0).forEach((loop) => loop.kill());
  };

  return {
    enter(finished) {
      gsap.killTweensOf(ticket); // it may still be falling from last time
      gsap.set(ticket, { clearProps: 'transform' });
      gsap.set(ticket, { rotation: -1.3 }); // nobody puts a ticket down perfectly straight
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!calm) comeAlive();
      if (finished) {
        gsap.set(curtains, { x: open });
        return;
      }
      intro = gsap.timeline()
        .to(curtains, { x: open, duration: 2.2, ease: 'power2.inOut' }, 0.5)
        .from(decorations, { y: -1000, duration: 1.7, stagger: 0.09, ease: 'back.out(.9)' }, 1.2)
        .from(numbers, { y: -1100, duration: 1.8, stagger: 0.2, ease: 'back.out(1.1)' }, 1.7)
        .from(ticket, { y: () => window.innerHeight * 0.6, rotation: -7, duration: 1.3, ease: 'back.out(1.1)' }, 3.2);
    },
    leave(done) {
      stop();
      glints.remove();
      gsap.timeline({ onComplete: done })
        .to([...decorations, ...numbers], { y: '-=1300', duration: 1.3, stagger: 0.04, ease: 'power2.in' }, 0)
        .to(ticket, { y: () => window.innerHeight * 0.6, rotation: 9, duration: 0.9, ease: 'back.in(1.2)' }, 0)
        .to(floor, { y: 200, duration: 0.9, ease: 'power2.in' }, 0.3)
        .to(curtains, { x: open - 400, duration: 1.2, ease: 'power2.in' }, 0.3)
        .to(valance, { y: -260, duration: 1, ease: 'power2.in' }, 0.4)
        .to(wall, { opacity: 0, duration: 1.6, ease: 'sine.inOut' }, 0.5);
    },
    destroy() {
      stop();
      gsap.killTweensOf(ticket);
      gsap.set(ticket, { clearProps: 'transform' });
    },
  };
};
