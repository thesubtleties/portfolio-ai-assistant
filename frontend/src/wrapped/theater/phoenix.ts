import { gsap } from 'gsap';
import { palm } from './belongings';
import { catHead } from './cats';
import { direct, sway, type Act } from './direct';
import { gyro, pasta, steak, taco } from './food';
import { diningRoom, hangRoof } from './house';
import { tower } from './nashville';
import { circle, el, group, hang, reseed } from './paper';
import { stranger, traveler, type Stranger } from './people';
import { bar, box, card, cloud, small, tree } from './props';
import type { SceneFactory } from './scene';

const PASSENGERS: Array<Stranger | 'pi'> = [
  { skin: '#8A5A3E', hair: '#2B2224', shirt: '#D9A441' },
  'pi',
  { skin: '#EBC1A2', hair: '#A5552F', shirt: '#5E7F8C', long: true },
  { skin: '#C98F6B', hair: '#3A2C2A', shirt: '#A8584E' },
  { skin: '#F0CDB3', hair: '#D8D4CC', shirt: '#6A5D86', long: true },
];

/** Facing left, because Phoenix is west. About 660 wide. */
export function plane(g: Element, id: string): void {
  small('M214-46L300-164H350L326-44Z', '#2F8078', g);
  card('M-326 4C-330-34-286-64-216-72H250C300-70 340-56 344-34C346-14 300 26 214 32H-216C-286 32-322 26-326 4Z', '#F6F3EC', g, { step: 12, wobble: 0.6 });
  small('M-322 12C-296 30-240 32-216 32H214C262 30 300 16 322 0H-322Z', '#DDE2E2', g);
  el('path', { d: 'M-314-4H330', stroke: '#2F8078', 'stroke-width': 7 }, g);
  small('M-296-34C-284-48-262-58-242-60L-246-34Z', '#2C3F4C', g);
  PASSENGERS.forEach((who, i) => {
    const x = -178 + i * 84;
    small(box(x - 27, -64, 54, 56, 20), '#D3D9DA', g);
    const clip = `${id}-seat-${i}`;
    el('path', { d: box(x - 22, -59, 44, 46, 16) }, el('clipPath', { id: clip }, g));
    const seat = el('g', { 'clip-path': `url(#${clip})` }, g);
    el('path', { d: box(x - 22, -59, 44, 46, 16), fill: '#33505E' }, seat);
    if (who === 'pi') catHead(group(seat, 'seat-pi'), 'pi', x, -14, 0.62);
    else stranger(group(seat, 'seat'), who, x, -19, 0.5);
  });
  small('M-34 12H70L190 104H140Z', '#C9D0D0', g);
  small('M34 52H96C106 52 108 76 96 80H38C28 76 28 56 34 52Z', '#2F8078', g);
}

function saguaro(parent: Element, x: number, y: number, s: number): void {
  const g = group(parent, 'cactus', `translate(${x} ${y}) scale(${s})`);
  small(bar([0, 0], [0, -150], 32), '#4F7A55', g);
  small(bar([0, -58], [-44, -62], 21), '#4F7A55', g);
  small(bar([-44, -62], [-44, -112], 21), '#4F7A55', g);
  small(bar([0, -80], [40, -84], 19), '#4F7A55', g);
  small(bar([40, -84], [40, -126], 19), '#4F7A55', g);
  el('path', { d: 'M-6-4V-150M6-4V-150M-44-68V-110M40-88V-124', stroke: '#2F5540', 'stroke-width': 2.4, 'stroke-linecap': 'round' }, g);
}

/** Phoenix for the holidays: up into the blue, plenty to eat, and home again. */
export const phoenix: SceneFactory = (stage, { half }) => {
  reseed(51);
  const loops: gsap.core.Animation[] = [];
  const all = (selector: string) => stage.querySelectorAll(selector);
  const zoom = Math.min(1, (half * 2) / 800);
  const place = `translate(800 900) scale(${zoom}) translate(-800 -900)`;
  const ground = (className: string) => group(group(stage, 'ground', place), className);
  const hung = (className: string, x: number, y: number, strings?: Array<[number, number]>) => {
    const { drop, piece } = hang(stage, x, y, strings);
    drop.classList.add(className);
    return piece;
  };

  const sun = hung('sun', 800 + 0.66 * half, 270);
  card(circle(0, 0, 66), '#F8D98A', sun);
  small(circle(0, 0, 46), '#FFF0BF', sun);
  cloud(hung('cloud', 800 - 0.7 * half, 330), 1.1, '#F7F7F3');
  cloud(hung('cloud', 800 + 0.34 * half, 395), 0.8, '#F7F7F3');

  // Clouds that stream past while the plane is up.
  const passing = group(stage, 'passing');
  for (const offset of [-1800, 0, 1800, 3600]) {
    for (const [x, y, s] of [[140, 420, 1.2], [620, 640, 1.7], [1120, 500, 1], [1500, 720, 1.5]]) {
      cloud(group(passing, '', `translate(${x + offset} ${y})`), s, '#F7F7F3');
    }
  }

  // The desert.
  const desert = ground('desert');
  card('M-900 960V676L-520 640L-260 668L-20 610L150 640L330 604C380 560 430 548 480 560C520 540 580 552 620 600L800 636L1040 586L1210 624L1420 590L1700 640L2500 610V960Z', '#B78777', desert, { step: 20, wobble: 1.4 });
  card('M-900 960V716C-500 700-200 730 200 712S800 700 1100 722S1900 700 2500 716V960Z', '#D3A06E', desert, { step: 24 });
  palm(desert, 1150, 742, 150);
  palm(desert, 1092, 748, 108);
  saguaro(desert, 474, 768, 1.05);
  saguaro(desert, 1300, 772, 1.2);
  saguaro(desert, 250, 770, 0.8);
  card('M-900 990V772C-400 762 200 784 800 770S2000 782 2500 768V990Z', '#E3C08D', desert, { step: 26 });

  // The airport.
  const tarmac = ground('tarmac');
  card('M-900 790H2500V990H-900Z', '#8B98A3', tarmac, { step: 40 });
  el('path', { d: Array.from({ length: 24 }, (_, i) => box(-880 + i * 150, 842, 80, 8, 2)).join(''), fill: '#F2E6B8' }, tarmac);
  traveler(ground('walker'), 800, 820, 1.12);

  const big = hung('big-plane', 800, 900 - 340 * zoom, [[-150 * zoom, -66 * zoom], [180 * zoom, -66 * zoom]]);
  plane(group(big, '', `scale(${zoom * 0.98})`), 'out');

  // Lunch. Each bite is a hole that opens in the mask.
  const meals: Array<[draw: (g: Element) => void, x: number, y: number, scale: number]> = [
    [taco, -150, 540, 1.35], [pasta, 150, 560, 1.3], [gyro, -110, 600, 1.35], [steak, 60, 560, 1.7],
  ];
  meals.forEach(([draw, x, y, scale], i) => {
    const piece = hung(`meal-${i}`, 800 + x * zoom, 900 - (900 - y) * zoom);
    const g = group(piece, '', `scale(${scale * zoom})`);
    const mask = el('mask', { id: `meal-${i}`, maskUnits: 'userSpaceOnUse', x: -110, y: -110, width: 220, height: 160 }, g);
    el('rect', { x: -110, y: -110, width: 220, height: 160, fill: '#fff' }, mask);
    for (const [bx, by, r] of [[52, -40, 34], [-46, -48, 36], [2, -30, 100]]) {
      el('circle', { cx: bx, cy: by, r: 0, 'data-r': r, fill: '#000', class: 'bite' }, mask);
    }
    draw(el('g', { mask: `url(#meal-${i})` }, group(g, '', 'translate(0 40)')));
  });

  diningRoom(ground('room'), true);
  hangRoof(stage, zoom);

  // Back in Nashville.
  const home = ground('nashville');
  card('M-900 960V690C-500 650-100 680 300 660S1000 640 1400 668S2100 640 2500 670V960Z', '#2F5F49', home, { step: 22 });
  const skyline = group(home, 'skyline', 'translate(0 -14)');
  for (const [x, w, h, color, top] of [
    [560, 70, 120, '#24493A', 'slant'], [636, 64, 168, '#1F4034', 'step'], [708, 70, 112, '#24493A', ''], [870, 72, 132, '#24493A', ''],
    [944, 64, 176, '#1F4034', 'step'], [1020, 74, 116, '#24493A', 'slant'], [790, 96, 226, '#1A382D', 'batman'],
  ] as const) tower(skyline, x, w, h, color, top);
  card('M-900 990V738C-400 716 100 750 600 730S1400 716 1800 742S2300 726 2500 736V990Z', '#244F3B', home, { step: 24 });
  [[300, 1.2], [392, 0.9], [500, 1.25], [596, 0.85], [1000, 0.95], [1090, 1.3], [1190, 0.9], [1290, 1.25], [180, 1], [1400, 1]].forEach(([x, s], i) =>
    tree(home, x, 782, s, i % 2 ? 'round' : 'pine', ['#3F6B4E', '#55805A', '#35593F'][i % 3])
  );
  card('M-900 990V786C-300 772 400 796 1000 780S2000 792 2500 782V990Z', '#183A2B', home, { step: 26 });
  const returning = hung('return-plane', 800, 340, [[-60, -26], [70, -26]]);
  plane(group(returning, '', `scale(${-0.42 * Math.max(zoom, 0.7)} ${0.42 * Math.max(zoom, 0.7)})`), 'back');

  gsap.set(all('.sway > path:first-child, .roof .sway > path:nth-child(2), .big-plane .sway > path:nth-child(2)'), { opacity: 0.55 });
  gsap.set(passing, { autoAlpha: 0 });
  gsap.set(all('.desert, .nashville'), { y: 620 });
  gsap.set(all('.big-plane'), { x: 2000 });
  gsap.set(all('.return-plane'), { x: -1500 });
  gsap.set(all('.big-plane .seat'), { y: 34 });
  gsap.set(all('.meal-0, .meal-1, .meal-2, .meal-3, .roof'), { y: -1300 });
  gsap.set(all('.room'), { x: 2300 });

  const eat = (tl: gsap.core.Timeline, meal: number, at: number) => {
    tl.to(all(`.meal-${meal}`), { y: 0, duration: 0.7, ease: 'back.out(1.3)' }, at);
    all(`.meal-${meal} .bite`).forEach((bite, i) =>
      tl.to(bite, { attr: { r: Number((bite as SVGElement).dataset.r) }, duration: 0.09, ease: 'power4.out' }, at + 0.95 + i * 0.3)
    );
    tl.to(all(`.meal-${meal}`), { y: -1300, duration: 0.6, ease: 'power2.in' }, at + 1.95);
  };

  const acts: Act[] = [
    [/first flight/i, (tl) => {
      loops.push(gsap.fromTo(passing, { x: -1800 }, { x: 0, duration: 15, repeat: -1, ease: 'none' }));
      tl.to(all('.walker'), { x: -1300, duration: 1.7, ease: 'power2.in' }, 0)
        .to(all('.tarmac'), { y: 420, duration: 1.4, ease: 'power2.in' }, 0.9)
        .to(all('.cloud'), { y: -900, duration: 1.4, ease: 'power2.in' }, 0.4)
        .to(passing, { autoAlpha: 1, duration: 1 }, 1.4)
        .to(all('.big-plane'), { x: 0, duration: 2.4, ease: 'power3.out' }, 1.2)
        // Everybody wants to say hi.
        .to(all('.big-plane .seat'), { y: 0, duration: 0.55, stagger: 0.3, ease: 'back.out(1.8)' }, 3.4)
        .to(all('.big-plane .stranger'), { rotation: (i: number) => (i === 0 ? 12 : -12), transformOrigin: '50% 100%', duration: 0.6, stagger: 0.12, ease: 'back.out(2)' }, 4.8)
        .to(all('.desert'), { y: 0, duration: 2.6, ease: 'power2.out' }, 6.4)
        .to(all('.big-plane'), { y: 26, rotation: -3, transformOrigin: '50% 50%', duration: 2.4, ease: 'sine.inOut' }, 6.4)
        .to(passing, { autoAlpha: 0, duration: 1.6 }, 6.4);
    }],
    [/comfort food/i, (tl) => {
      tl.to(all('.big-plane'), { x: -2000, duration: 1.6, ease: 'power2.in' }, 0);
      eat(tl, 0, 1.3);
      eat(tl, 1, 2.7);
      eat(tl, 2, 4.1);
      tl.to(all('.meal-3'), { y: 0, duration: 1, ease: 'back.out(1.1)' }, 6.2);
    }],
    [/great to be back/i, (tl) => {
      tl.to(all('.meal-3'), { y: -1300, duration: 1.2, ease: 'power2.in' }, 0)
        .to(all('.room'), { x: 0, duration: 2.2, ease: 'power3.out' }, 0.6)
        .to(all('.roof'), { y: 0, duration: 2, ease: 'power3.out' }, 1.8);
    }],
    [/landing back/i, (tl) => {
      tl.to(all('.room'), { x: -2300, duration: 2, ease: 'power2.inOut' }, 0)
        .to(all('.roof'), { y: -1300, duration: 1.4, ease: 'power2.in' }, 0)
        .to(all('.desert'), { y: 620, duration: 1.8, ease: 'power2.in' }, 0.3)
        .to(all('.sun'), { y: -1000, duration: 1.4, ease: 'power2.in' }, 0.3)
        .to(all('.return-plane'), { x: 0, duration: 2.6, ease: 'sine.out' }, 1)
        .to(all('.return-plane'), { x: 1700, duration: 2.6, ease: 'sine.in' }, 3.8)
        .to(all('.nashville'), { y: 0, duration: 2.4, ease: 'power3.out' }, 1.4)
        .to(all('.skyline .lit'), { opacity: 1, duration: 0.5, ease: 'steps(3)', stagger: 0.2 }, 4.2);
    }],
  ];

  return direct(stage, {
    loops,
    acts,
    idle: () => {
      sway(stage, loops, 0.7);
      loops.push(gsap.to(all('.walker .cat-head, .seat-pi'), { rotation: 5, transformOrigin: '50% 100%', duration: 1.3, repeat: -1, yoyo: true, repeatDelay: 0.7, ease: 'sine.inOut' }));
      loops.push(gsap.to(all('.room .bulbs path'), { opacity: 0.45, duration: 0.9, repeat: -1, yoyo: true, stagger: { each: 0.23 }, ease: 'sine.inOut' }));
      loops.push(gsap.to(all('.room .cat .tail'), { rotation: -7, svgOrigin: '26 -10', duration: 1.7, repeat: -1, yoyo: true, stagger: 0.4, ease: 'sine.inOut' }));
      loops.push(gsap.to(all('.cursor'), { opacity: 0, duration: 0.01, repeat: -1, yoyo: true, repeatDelay: 0.62 }));
    },
    arrive: () =>
      gsap.timeline({ delay: 1.6 })
        .from(all('.sun'), { y: -1000, duration: 1.8, ease: 'back.out(.9)' }, 0)
        .from(all('.cloud'), { y: -1000, duration: 1.7, stagger: 0.2, ease: 'back.out(.9)' }, 0.2)
        .from(all('.tarmac'), { y: 300, duration: 1.1, ease: 'power3.out' }, 0.3)
        .from(all('.walker'), { x: 1300 + Math.max(0, half - 800), duration: 2.4, ease: 'power2.out' }, 0.9)
        .from(all('.walker .traveler'), { y: -9, duration: 0.2, repeat: 11, yoyo: true, ease: 'sine.inOut' }, 0.9),
  });
};
