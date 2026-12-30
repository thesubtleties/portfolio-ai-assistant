import { gsap } from 'gsap';
import { between, circle, el, group, hang, mix, random, reseed } from './paper';
import { bar, blob, box, card, cloud, rider, small, strike, tree, wheel } from './props';
import type { SceneFactory } from './scene';

const GROUND = 690;
const LEAVES = ['#35503F', '#4A6A4D', '#2A3F38'];
const TIRE = '#241820';

/** A line of hills that repeats every 1600, so it can roll past forever. */
const hills = (y: number, waves: Array<[height: number, count: number, shift: number]>) => {
  let d = 'M-100 960';
  for (let x = -100; x <= 3300; x += 40) {
    const lift = waves.reduce((sum, [h, n, s]) => sum + h * Math.sin((x / 1600) * 2 * Math.PI * n + s), 0);
    d += `L${x} ${(y + lift).toFixed(1)}`;
  }
  return `${d}L3300 960Z`;
};

function tower(parent: Element, x: number, width: number, height: number, color: string, top = ''): void {
  const g = group(parent, 'tower');
  const [left, right, roof] = [x - width / 2, x + width / 2, GROUND - height];
  const y = GROUND;
  const outlines: Record<string, string> = {
    // The AT&T Building, which everyone in Nashville calls the Batman Building.
    batman:
      `M${x - 55} ${y}V${y - 232}L${x - 47} ${y - 246}V${y - 318}L${x - 42} ${y - 372}L${x - 37} ${y - 318}V${y - 282}` +
      `C${x - 24} ${y - 262} ${x + 24} ${y - 262} ${x + 37} ${y - 282}V${y - 318}L${x + 42} ${y - 372}L${x + 47} ${y - 318}` +
      `V${y - 246}L${x + 55} ${y - 232}V${y}Z`,
    step: `M${left} ${y}V${roof}H${x - width / 4}V${roof - 28}H${x + width / 4}V${roof}H${right}V${y}Z`,
    slant: `M${left} ${y}V${roof}L${right} ${roof - 34}V${y}Z`,
  };
  card(outlines[top] ?? `M${left} ${y}V${roof}H${right}V${y}Z`, color, g, { step: 14, wobble: 0.7, shadowSize: 0.7 });
  let lit = '';
  let dark = '';
  for (let a = left + 12; a < right - 14; a += 17) {
    for (let b = roof + 18; b < y - 14; b += 22) {
      if (random() > 0.55) lit += box(a, b, 8, 11);
      else dark += box(a, b, 8, 11);
    }
  }
  el('path', { d: dark, fill: '#000', 'fill-opacity': 0.16 }, g);
  el('path', { d: lit, fill: '#F7CF86', class: 'lit', opacity: 0.22 }, g);
}

function scooter(g: Element): void {
  small(bar([-52, -16], [58, -16], 11), '#E9DFCF', g);
  wheel(g, -62, -13, 14, TIRE, '#C9BBAA');
  wheel(g, 66, -13, 14, TIRE, '#C9BBAA');
  small(bar([64, -18], [46, -128], 8), '#E9DFCF', g);
  small(box(-46, -122, 24, 42, 8), '#D9893F', g);
  rider(g, {
    hip: [-10, -84], neck: [2, -132], hand: [44, -126], knee: [2, -52], foot: [-8, -26],
    shirt: '#3E7C82', pants: '#2C3A55', helmet: '#F0C25E',
  });
  small(bar([50, -130], [34, -130], 8), TIRE, g);
}

function squirrel(g: Element): void {
  const fur = '#B5673A';
  small('M-26-6C-76-6-98-58-68-92C-46-114-10-100-18-74C-24-60-46-66-44-50C-42-36-20-34-14-14Z', mix(fur, '#ffffff', 0.12), group(g, 'tail'));
  small(bar([-18, -6], [-2, -3], 10), fur, g);
  small(bar([20, -8], [34, -3], 8), fur, g);
  small('M-30-2C-40-32-20-54 6-50C24-48 34-38 34-26C34-10 28-2 20-2Z', fur, g);
  small('M30-66L33-84L43-68Z', fur, g);
  small(blob(38, -52, 20, 15), fur, g);
  el('path', { d: circle(44, -56, 3) + circle(58, -50, 2.6), fill: '#1b1015' }, g);
}

function motorcycle(g: Element): void {
  const frame = '#2B2430';
  const metal = '#6F6A78';
  const tank = '#F2EADB';
  wheel(g, -108, -48, 48, '#1E1820', '#8D8796');
  wheel(g, 112, -48, 48, '#1E1820', '#8D8796');
  small(bar([-108, -48], [-20, -66], 12), metal, g);
  small(bar([112, -48], [76, -138], 10), '#C9A24E', g);
  small('M-44-58C-46-98-20-112 14-110L58-104C66-80 52-46 28-36L-22-34C-38-36-44-46-44-58Z', frame, g);
  small(circle(8, -70, 19), metal, g);
  small(bar([-14, -36], [-78, -52], 17), mix(metal, '#ffffff', 0.2), g);
  small('M-24-112C-56-108-84-124-122-140L-128-129C-98-104-64-92-22-97Z', frame, g);
  rider(g, {
    hip: [-34, -134], neck: [22, -184], hand: [62, -154], knee: [30, -112], foot: [-10, -62], scale: 1.12,
    shirt: '#3B4A66', pants: '#28303F', helmet: tank,
  });
  small('M-26-108C-18-146 36-156 72-134L64-104C34-96 2-96-26-102Z', tank, g);
  el('path', { d: 'M-8-112C8-132 40-134 62-124', stroke: '#9C3F1E', 'stroke-width': 5, fill: 'none' }, g);
  small(bar([74, -140], [56, -156], 8), frame, g);
  small(circle(96, -132, 15), metal, g);
  el('path', { d: circle(99, -132, 9), fill: '#FFE9B0' }, g);
}

/** Faces left, with a very large taco on the roof. */
function tacoTruck(g: Element): void {
  const body = '#EFE3CC';
  const shell = group(g, 'taco', 'translate(34 -166) rotate(-6)');
  small('M-52 0C-50-46-26-66 4-66S58-44 60 0Z', '#C9862F', shell);
  small('M-50-8C-56-30-40-34-38-46C-28-46-26-62-12-62C-4-72 12-72 20-62C34-62 38-48 48-42C48-30 62-24 56-8Z', '#6E9A4B', shell);
  for (const [x, y] of [[-32, -36], [-6, -56], [24, -52], [44, -30]]) small(circle(x, y, 7), '#C4452F', shell);
  small('M-58 4C-54-36-28-54 2-54S60-34 64 4Z', '#E8B04E', shell);
  small(bar([20, -170], [20, -148], 8), '#7D6A58', g);
  small(bar([50, -170], [50, -148], 8), '#7D6A58', g);

  small('M-92-20H-152C-160-20-162-28-161-40L-156-72C-154-80-148-82-142-86L-124-128C-122-134-116-136-110-136H-88Z', '#2F8078', g);
  small('M-104-88H-134L-119-122H-104Z', '#CFE0DA', g);
  card(box(-96, -154, 244, 136, 9), body, g, { step: 12, wobble: 0.6, shadowSize: 0.6 });
  small(box(-96, -52, 244, 18), '#2F8078', g);
  small(box(-62, -118, 122, 54, 4), '#4A2B22', g);
  el('path', { d: box(-57, -113, 112, 44, 3), fill: '#F6C36B', class: 'lamp' }, g);
  small(bar([-68, -62], [66, -62], 9), '#7D5A3C', g);
  // A striped awning.
  const stripe = 134 / 6;
  for (let i = 0; i < 6; i++) {
    const x = -68 + i * stripe;
    small(`M${x} -128H${x + stripe}V-108Q${x + stripe / 2} -96 ${x} -108Z`, i % 2 ? '#F6EEDF' : '#C4452F', g);
  }
  const sign = el('text', {
    x: 104, y: -92, 'text-anchor': 'middle', 'font-size': 21, 'font-weight': 500,
    'font-family': "'Space Grotesk', sans-serif", fill: '#C4452F',
  }, g);
  sign.textContent = 'TACOS';
  small(box(80, -84, 48, 22, 3), '#2F8078', g);
  wheel(g, -112, -18, 23, TIRE, '#C9BBAA');
  wheel(g, 88, -18, 23, TIRE, '#C9BBAA');
}

/** Downtown at dusk, then out of town on the motorcycle. */
export const nashville: SceneFactory = (stage) => {
  reseed(11);
  const loops: gsap.core.Animation[] = [];
  let intro: gsap.core.Timeline | null = null;
  let act: gsap.core.Timeline | null = null;
  const all = (selector: string) => stage.querySelectorAll(selector);
  const ground = (className = '', transform = '') => group(group(stage, 'ground', transform), className);

  const hung = (className: string, x: number, y: number) => {
    const { drop, piece } = hang(stage, x, y);
    drop.classList.add(className);
    return piece;
  };
  cloud(hung('cloud', 540, 345), 1.05, '#8A3F5E');
  cloud(hung('cloud', 1290, 275), 1.3, '#8A3F5E');
  small(circle(0, 0, 50), '#F4E3C1', hung('moon', 965, 352));
  const sun = hung('sun', 690, 490);
  card(circle(0, 0, 140), '#C2602F', sun);
  card(circle(0, 0, 92), '#F2B45C', sun);

  card(hills(640, [[26, 1, 0.5], [12, 3, 1]]), '#883A58', ground('far'), { step: 22 });
  const city = ground('city');
  const blocks: Array<[x: number, width: number, height: number, shade: number, top?: string]> = [
    [260, 90, 170, 1, 'slant'], [372, 76, 240, 0, 'step'], [466, 96, 150, 2], [560, 72, 215, 1], [642, 84, 268, 0, 'slant'],
    [1010, 80, 230, 1, 'step'], [1100, 100, 165, 2], [1204, 78, 250, 0], [1300, 92, 140, 1, 'slant'], [730, 80, 185, 2], [935, 74, 150, 2],
  ];
  for (const [x, width, height, shade, top] of blocks) tower(city, x, width, height, ['#4A2348', '#592B52', '#3D1C3E'][shade], top);
  tower(city, 834, 96, 226, '#33183A', 'batman');
  card(hills(700, [[16, 1, 2], [10, 2, 0]]), '#4C2144', ground('near'), { step: 22 });

  // The trees are planted twice, a screen apart, so the row can loop.
  const row = ground('row');
  for (const offset of [0, 1600]) {
    reseed(99);
    [70, 210, 330, 520, 620, 1010, 1130, 1290, 1420, 1540].forEach((x, i) =>
      tree(row, x + offset, 782, between(0.72, 1.12), i % 2 ? 'round' : 'pine', LEAVES[i % 3])
    );
  }
  const road = ground('road');
  card('M-100 778H3300V960H-100Z', '#2B1830', road, { step: 30 });
  el('path', {
    d: Array.from({ length: 22 }, (_, i) => box(-80 + i * 160, 838, 84, 8, 2)).join(''), fill: '#E3BC9C', class: 'dashes',
  }, road);

  tacoTruck(ground('truck', 'translate(884 808) scale(.84)'));
  scooter(ground('scooter', 'translate(760 826) scale(1.02)'));
  squirrel(ground('squirrel', 'translate(800 868) scale(-.9 .9)'));
  motorcycle(ground('motorcycle', 'translate(800 838)'));
  gsap.set(all('.truck'), { x: 1500 });
  gsap.set(all('.scooter'), { x: -1300 });
  gsap.set(all('.squirrel'), { x: -1200 });
  gsap.set(all('.motorcycle'), { x: -1500 });
  gsap.set(all('.sun'), { y: -900 });

  const spin = (selector: string, turns: number) =>
    [all(`${selector} .wheel`), { rotation: `+=${turns * 360}`, transformOrigin: '50% 50%' }] as const;
  const recolor = (tl: gsap.core.Timeline, selector: string, color: string, at: number) =>
    tl
      .to(all(`${selector} .fill`), { attr: { fill: color }, duration: 1.8, ease: 'sine.inOut' }, at)
      .to(all(`${selector} .edge`), { attr: { fill: mix(color, '#ffffff', 0.22) }, duration: 1.8, ease: 'sine.inOut' }, at);

  /** What each page does, found by a word in it, so pages can move around freely. */
  const acts: Array<[word: RegExp, play: (tl: gsap.core.Timeline, finished: boolean) => void]> = [
    [/is it great/i, (tl) => {
      tl.to(all('.lit'), { opacity: 1, duration: 0.5, ease: 'steps(3)', stagger: { each: 0.13, from: 'random' } }, 0.6);
    }],
    [/scooter/i, (tl) => {
      const [wheels, turn] = spin('.scooter', 5);
      tl.to(all('.scooter'), { x: 0, duration: 2.2, ease: 'power2.out' }, 0.5)
        .to(wheels, { ...turn, duration: 2.2, ease: 'power2.out' }, 0.5);
    }],
    [/squirrel/i, (tl) => {
      const hop = { y: -16, yoyo: true, duration: 0.11 };
      tl.to(all('.squirrel'), { x: -138, duration: 0.9, ease: 'power2.out' }, 2)
        .to(all('.squirrel'), { ...hop, repeat: 7 }, 2)
        .to(all('.squirrel .tail'), { rotation: -16, svgOrigin: '-20 -8', duration: 0.16, repeat: 7, yoyo: true }, 3)
        .to(all('.squirrel'), { x: 1200, duration: 1.2, ease: 'power2.in' }, 4.6)
        .to(all('.squirrel'), { ...hop, repeat: 11 }, 4.6);
    }],
    [/taco/i, (tl) => {
      const [wheels, turn] = spin('.truck', -4);
      const [mine, mineTurn] = spin('.scooter', -0.5);
      // Late enough to land with the line after the beat.
      tl.to(all('.scooter'), { x: -96, duration: 1.2, ease: 'power1.inOut' }, 2.8)
        .to(mine, { ...mineTurn, duration: 1.2, ease: 'power1.inOut' }, 2.8)
        .to(all('.truck'), { x: 0, duration: 2, ease: 'power2.out' }, 3.1)
        .to(wheels, { ...turn, duration: 2, ease: 'power2.out' }, 3.1)
        .fromTo(all('.taco'), { rotation: -14 }, { rotation: -6, duration: 1.4, ease: 'elastic.out(1.4,.35)' }, 4.9);
    }],
    [/motorcycle/i, (tl) => {
      const [wheels, turn] = spin('.motorcycle', 3);
      tl.to(all('.truck'), { x: -1700, duration: 1.8, ease: 'power2.in' }, 0)
        .to(all('.scooter'), { x: 1400, duration: 1.6, ease: 'power2.in' }, 0.1)
        .to(all('.moon'), { y: -900, duration: 1.3, ease: 'power2.in' }, 0.3)
        .to(all('.tower'), { y: 470, duration: 1, stagger: 0.05, ease: 'back.in(1.1)' }, 0.6)
        .to(all('.sun'), { y: 0, duration: 1.9, ease: 'back.out(.9)' }, 1.3)
        .to(all('.motorcycle'), { x: 0, duration: 2, ease: 'power3.out' }, 2)
        .to(wheels, { ...turn, duration: 2, ease: 'power3.out' }, 2);
      recolor(tl, '.far', '#B9582C', 0.6);
      recolor(tl, '.cloud', '#B9582C', 0.6);
      recolor(tl, '.near', '#742A1E', 0.6);
      recolor(tl, '.road', '#331A24', 0.6);
    }],
    [/journey/i, (_tl, finished) => {
      const roll = (selector: string, distance: number, duration: number) =>
        gsap.to(all(selector), { x: -distance, duration, repeat: -1, ease: 'none' });
      const [wheels, turn] = spin('.motorcycle', 1);
      const ride = gsap.timeline()
        .add(roll('.row', 1600, 5.2), 0)
        .add(roll('.near', 1600, 14), 0)
        .add(roll('.far', 1600, 32), 0)
        .add(roll('.dashes', 160, 0.36), 0)
        .to(wheels, { ...turn, duration: 0.55, repeat: -1, ease: 'none' }, 0)
        .to(all('.motorcycle'), { y: -3, duration: 0.17, repeat: -1, yoyo: true, ease: 'sine.inOut' }, 0);
      loops.push(ride);
      if (!finished) loops.push(gsap.fromTo(ride, { timeScale: 0.01 }, { timeScale: 1, duration: 2.2, ease: 'power1.in' }));
    }],
  ];

  const stop = () => {
    intro?.kill();
    act?.kill();
    loops.splice(0).forEach((loop) => loop.kill());
  };

  return {
    enter(finished) {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      stage.querySelectorAll('.sway').forEach((piece, i) => {
        loops.push(gsap.fromTo(piece,
          { attr: { transform: 'rotate(-1.2 0 -900)' } },
          { attr: { transform: 'rotate(1.2 0 -900)' }, duration: 3 + i * 0.4, repeat: -1, yoyo: true, ease: 'sine.inOut' }
        ));
      });
      if (finished) return;
      intro = gsap.timeline({ delay: 0.9 })
        .from(all('.moon, .cloud'), { y: -800, duration: 1.6, stagger: 0.18, ease: 'back.out(1.1)' }, 0)
        .from(all('.far'), { y: 420, duration: 1.1, ease: 'back.out(1.1)' }, 0.2)
        .from(all('.tower'), { y: 480, duration: 1, stagger: 0.07, ease: 'back.out(1.35)' }, 0.5)
        .from(all('.near'), { y: 340, duration: 1.1, ease: 'back.out(1.1)' }, 0.6)
        .from(all('.road'), { y: 220, duration: 0.9, ease: 'back.out(1)' }, 0.95)
        .from(all('.tree'), {
          rotation: (i: number) => (i % 2 ? 95 : -95), scale: 0.4, svgOrigin: '0 0', duration: 1, stagger: 0.045, ease: 'back.out(1.8)',
        }, 1.15);
    },
    page({ text }, finished) {
      intro?.progress(1);
      act?.progress(1);
      act = gsap.timeline();
      for (const [word, play] of acts) if (word.test(text)) play(act, finished);
      if (finished) act.progress(1);
    },
    leave(done) {
      stop();
      strike(stage, done);
    },
    destroy: stop,
  };
};
