import { gsap } from 'gsap';
import { cat } from './cats';
import { calm, direct, sway, type Act } from './direct';
import { TV_FRAME, TV_LETTERS } from './logo';
import { scooter, squirrel, tower } from './nashville';
import { between, circle, el, group, hang, reseed } from './paper';
import { atLaptop, figure, seated } from './people';
import { bar, box, card, small, strike, tree } from './props';
import type { SceneFactory } from './scene';

const CREAM = '#F2EADB';
const WOOD = '#8A5F45';
const STREET = 780;

export const lettering = (g: Element, text: string, x: number, y: number, size: number, fill: string): SVGElement => {
  const line = el('text', { x, y, 'text-anchor': 'middle', 'font-size': size, 'font-weight': 500, 'font-family': "'Space Grotesk', sans-serif", fill }, g);
  line.textContent = text;
  return line;
};

function mug(g: Element, x: number, y: number, color: string): void {
  el('path', { d: circle(x + 13, y - 12, 7), fill: 'none', stroke: color, 'stroke-width': 4 }, g);
  small(box(x - 12, y - 24, 24, 24, 4), color, g);
  const steam = group(g, 'steam');
  el('path', { d: `M${x - 4} ${y - 30}q-6-8 0-15t0-15M${x + 5} ${y - 30}q-6-8 0-15`, stroke: '#fff', 'stroke-opacity': 0.5, 'stroke-width': 2.6, fill: 'none', 'stroke-linecap': 'round' }, steam);
}

/** Working from home, with help. */
function desk(g: Element): void {
  small('M560 790V600H650V790Z', '#6A4B3C', g); // shelves
  for (const y of [608, 668, 728]) {
    el('path', { d: box(568, y, 74, 50), fill: '#3C2B26' }, g);
    let x = 572;
    for (const [w, h, color] of [[10, 40, '#C4564A'], [8, 34, '#D9A441'], [12, 42, '#4F7F6B'], [9, 36, CREAM], [11, 40, '#4A6FA0']] as const) {
      small(box(x, y + 50 - h, w, h), color, g);
      x += w + 1.5;
    }
  }
  small('M574 600L580 574H606L612 600Z', '#C46A45', g);
  for (const [x, y] of [[568, 536], [586, 522], [606, 530], [620, 548]]) small(`M593 576C${x - 8} 562 ${x - 8} ${y + 8} ${x} ${y}C${x + 12} ${y + 10} ${x + 8} 566 593 576Z`, '#4F7F5B', g);

  for (const x of [774, 806]) {
    small(bar([x, 710], [x, 782], 19), '#2F3A4E', g);
    small(bar([x, 788], [x + (x < 790 ? -8 : 8), 788], 12), '#2A2226', g);
  }
  atLaptop(g, 790, 690, 1.18, true);
  for (const x of [682, 978]) small(bar([x, 700], [x, 792], 12), '#6A4B3C', g);
  card(box(660, 688, 340, 18, 5), WOOD, g, { step: 12, wobble: 0.6 });
  // The big screen, from behind.
  small(box(700, 676, 40, 12, 3), '#2B2C33', g);
  small(bar([720, 676], [720, 640], 9), '#2B2C33', g);
  small(box(676, 584, 88, 62, 5), '#3A3C45', g);
  mug(g, 862, 688, '#C4564A');
  cat(g, 'pi', 934, 690, 0.86);
}

export function television(g: Element): void {
  // Drawn around the spot between its rabbit ears, where the string goes.
  const tv = group(g, '', 'scale(.52) translate(-512 -112)');
  el('path', { d: box(258, 164, 510, 350, 40), fill: '#1D2A38' }, tv);
  const bars = group(tv, 'tv-bars');
  ['#E6DFD2', '#D9A441', '#5FA9B5', '#6E9A5B', '#A86A9A', '#C4564A', '#4A6FA0'].forEach((color, i) =>
    el('path', { d: box(264 + i * 71.2, 166, 72, 344), fill: color }, bars)
  );
  const picture = group(tv, 'tv-picture');
  el('path', { d: box(258, 164, 510, 350, 40), fill: '#3F93A6' }, picture);
  for (const letter of TV_LETTERS) card(letter, '#F8F6F0', picture, { step: 6, wobble: 0.5, shadowSize: 0.5 });
  card(TV_FRAME, '#F8F6F0', tv, { step: 13, wobble: 1 });
}

/** How many homes are on each hill, front to back. It adds up to exactly 500. */
const HOMES = [14, 24, 36, 50, 66, 84, 104, 122];
const HILLS = [812, 742, 682, 632, 590, 555, 527, 505];

/** Every home has one window, and every window is one person watching. */
function town(g: Element, reach: number): void {
  for (let row = HOMES.length - 1; row >= 0; row--) {
    const y = HILLS[row];
    const lift = (x: number) => Math.sin(x / (150 + row * 23) + row * 1.9) * (12 - row * 0.8);
    let hill = 'M-900 1000';
    for (let x = -900; x <= 2500; x += 34) hill += `L${x} ${(y + lift(x)).toFixed(1)}`;
    card(`${hill}L2500 1000Z`, gsap.utils.interpolate('#16283F', '#345A80', row / 7), g, { step: 26, shadowSize: 0.5 });
    const gap = (reach * 2) / HOMES[row];
    const s = Math.min(gap / 58, 1.15 - row * 0.12);
    let walls = '';
    let roofs = '';
    const windows = ['', '', ''];
    for (let i = 0; i < HOMES[row]; i++) {
      const x = 800 - reach + gap * (i + 0.5) + between(-0.12, 0.12) * gap;
      const base = y + lift(x) + 3;
      walls += box(x - 20 * s, base - 30 * s, 40 * s, 32 * s);
      roofs += `M${x - 26 * s} ${base - 28 * s}L${x} ${base - 54 * s}L${x + 26 * s} ${base - 28 * s}Z`;
      const [w, h] = [Math.max(3.4, 17 * s), Math.max(3, 13 * s)];
      windows[i % 3] += box(x - w / 2, base - 15 * s - h / 2, w, h);
    }
    el('path', { d: walls, fill: gsap.utils.interpolate('#3B5674', '#40688E', row / 7) }, g);
    el('path', { d: roofs, fill: gsap.utils.interpolate('#6B3F48', '#2F5276', Math.min(1, row / 5)) }, g);
    windows.forEach((d, i) => {
      el('path', { d, fill: '#14202F', 'fill-opacity': 0.6 }, g);
      const lit = el('path', { d, fill: i === 1 ? '#9ADBE4' : '#FFD78A', class: `home-lights ${row === 0 && i === 0 ? 'first' : 'rest'}`, 'data-row': row }, g);
      if (row < 4) el('path', { d, stroke: '#0E1722', 'stroke-width': 1.6 * s, fill: 'none' }, g);
      gsap.set(lit, { opacity: 0 });
    });
  }
}

/** A plain little website, standing up like a building. */
function site(g: Element, x: number, width: number, height: number, color: string): void {
  const [left, top] = [x - width / 2, STREET - height];
  card(box(left, top, width, height, 4), CREAM, g, { step: 14, wobble: 0.6 });
  small(box(left, top, width, 20, 4), color, g);
  el('path', { d: [0, 1, 2].map((i) => circle(left + 11 + i * 10, top + 10, 3)).join(''), fill: '#fff', 'fill-opacity': 0.85 }, g);
  el('path', { d: box(left + 10, top + 30, width - 20, 30, 3), fill: color, 'fill-opacity': 0.5 }, g);
  for (let y = top + 72; y < STREET - 34; y += 24) {
    for (let k = 0; k < 3; k++) el('path', { d: box(left + 11 + (k * (width - 18)) / 3, y, (width - 40) / 3, 14, 2), fill: '#F7CF86', class: 'site-light', opacity: 0.4 }, g);
  }
  small(box(x - 9, STREET - 24, 18, 24), color, g);
}

type Spot = [x: number, y: number];
/** Where the strings are pinned: the tops of the buildings. */
const PINS: Spot[] = [[210, 590], [330, 556], [450, 584], [566, 524], [690, 632], [810, 470], [930, 604], [1010, 508], [1080, 642], [1186, 540], [1300, 588], [1420, 548]];
const LINKS: Array<[from: number, to: number]> = [[0, 1], [1, 3], [2, 4], [3, 4], [4, 6], [6, 8], [6, 7], [7, 9], [8, 9], [9, 11], [10, 11], [3, 7], [4, 8], [1, 2], [8, 10]];
/** These two get tied on when the last building arrives. */
const LAST_LINKS: Array<[from: number, to: number]> = [[3, 5], [5, 7], [4, 5], [5, 6]];
const sag = ([ax, ay]: Spot, [bx, by]: Spot): Spot => [(ax + bx) / 2, Math.max(ay, by) + Math.abs(bx - ax) * 0.16];

function skyBuilding(g: Element, x: number, width: number, height: number, color: string, top = ''): SVGGElement {
  const piece = group(g, 'block');
  tower(group(piece, '', 'translate(0 90)'), x, width, height, color, top); // towers stand at 690
  return piece;
}

/** What holds it all up. */
function bones(g: Element): void {
  card('M-900 1290C-300 1262 300 1300 800 1282S2000 1300 2500 1276V1800H-900Z', '#1B2F48', g, { step: 30 });
  let posts = '';
  let braces = '';
  for (let x = -560; x <= 2160; x += 160) {
    posts += box(x - 17, 812, 34, 490);
    braces += bar([x + 14, 846], [x + 146, 1016], 13) + bar([x + 146, 846], [x + 14, 1016], 13);
    small(box(x - 40, 1262, 80, 40, 4), '#A9A497', g);
  }
  card(braces, '#A9713F', g, { step: 16, wobble: 0.6, shadowSize: 0.6 });
  card(posts, '#D09A5C', g, { step: 20, wobble: 0.7, shadowSize: 0.7 });
  card(box(-900, 1016, 3400, 34), '#DDAA6B', g, { step: 34, wobble: 0.8 });
  card(box(-900, 806, 3400, 42), '#DDAA6B', g, { step: 34, wobble: 0.8 });
  for (let x = -560; x <= 2160; x += 160) el('path', { d: circle(x, 827, 5) + circle(x, 1033, 5), fill: '#6E4524' }, g);
  // Burned into the wood, for anyone who looks.
  lettering(g, 'DAY ONE', 800, 1041, 21, '#7A4D28');
  const water = group(g, 'water');
  el('path', { d: 'M-900 884Q-860 876-820 884T-740 884T-660 884T-580 884T-500 884T-420 884T-340 884T-260 884T-180 884T-100 884T-20 884T60 884T140 884T220 884T300 884T380 884T460 884T540 884T620 884T700 884T780 884T860 884T940 884T1020 884T1100 884T1180 884T1260 884T1340 884T1420 884T1500 884T1580 884T1660 884T1740 884T1820 884T1900 884T1980 884T2060 884T2140 884T2220 884T2300 884T2380 884T2460 884V1800H-900Z', fill: '#4E9CC4', 'fill-opacity': 0.17, stroke: '#BFE2EE', 'stroke-opacity': 0.6, 'stroke-width': 3 }, water);
}

function cafe(g: Element): void {
  card('M-900 806C-400 800 200 810 640 804Q668 806 672 830V990H-900Z', '#B9A98F', g, { step: 24 });
  card(box(378, 560, 214, 246), '#7A4A3E', g, { step: 16, wobble: 0.6 });
  small(box(368, 552, 234, 14), '#5B352D', g);
  lettering(g, 'COFFEE', 485, 604, 34, CREAM);
  small(box(398, 668, 104, 92), CREAM, g);
  el('path', { d: box(404, 674, 92, 80), fill: '#F0C67C' }, g);
  small(box(524, 676, 50, 130), '#3E2A26', g);
  for (let i = 0; i < 8; i++) {
    const x = 370 + i * 29;
    small(`M${x} 622H${x + 29}V652Q${x + 14.5} 664 ${x} 652Z`, i % 2 ? CREAM : '#3F7A66', g);
  }
  atLaptop(g, 598, 756, 1.02, true);
  small(bar([598, 768], [598, 830], 9), '#3A3C45', g);
  small(bar([570, 834], [626, 834], 9), '#3A3C45', g);
  card(box(530, 754, 138, 13, 5), WOOD, g, { step: 10, wobble: 0.5 });
  mug(g, 648, 754, CREAM);
}

function riverbank(g: Element): void {
  tree(g, 392, 700, 1.15, 'round', '#3F7356');
  card('M-900 700C-300 676 200 690 470 694C560 696 604 706 622 740C640 790 650 860 700 990H-900Z', '#2F5F49', g, { step: 22 });
  for (const x of [442, 532]) small(bar([x, 668], [x, 706], 8), '#4B372E', g);
  small(box(422, 656, 132, 12, 3), WOOD, g);
  const me = group(g, 'on-bench', 'translate(488 654) scale(.86)');
  seated(me, 'steven', 0, 0, 1);
  small(bar([22, -20], [58, -20], 6), '#2B2C33', me);
  small(bar([60, -21], [74, -58], 6), '#3A3C45', me);
  squirrel(group(g, 'visitor', 'translate(610 724) scale(-.42 .42)'));
}

/** The view from inside: a wall with a doorway, and two doors that slide behind it. */
function elevator(g: Element) {
  const doors = [-1, 1].map((side) => {
    const door = group(g, 'door');
    const x = side < 0 ? 618 : 800;
    card(box(x, 414, 182, 470), '#93A6B4', door, { step: 26, wobble: 0.5 });
    el('path', { d: box(x + 24, 440, 134, 190, 4) + box(x + 24, 652, 134, 200, 4), fill: '#7E93A3', stroke: '#B8C6CF', 'stroke-width': 2 }, door);
    return door;
  });
  const crack = el('path', { d: box(797.5, 418, 5, 460), fill: '#FFF1CF', opacity: 0 }, g);
  // The outside goes one way around and the doorway goes the other, which leaves a hole.
  card('M-1100-1300H2700V1300H-1100ZM622 418V872H978V418Z', '#274462', g, { step: 16, wobble: 0.7 });
  card('M608 404H992V872H976V420H624V872H608Z', '#C9A55E', g, { step: 16, wobble: 0.5, shadowSize: 0.5 });
  card('M-1100 872H2700V1300H-1100Z', '#1B3049', g, { step: 40 });
  small(box(756, 346, 88, 44, 6), '#14202F', g);
  const floor = lettering(g, '1', 800, 379, 30, '#F6C860');
  small(box(1024, 580, 48, 132, 6), '#93A6B4', g);
  for (let i = 0; i < 8; i++) el('path', { d: circle(1038 + (i % 2) * 20, 600 + Math.floor(i / 2) * 30, 7), fill: i === 1 ? '#F6C860' : '#D7E0E5' }, g);
  return { doors, crack, floor };
}

/** A year of work, from wherever I happened to be, and a city that grows out of it. */
export const building: SceneFactory = (stage, { half }) => {
  reseed(83);
  const loops: gsap.core.Animation[] = [];
  const all = (selector: string) => stage.querySelectorAll(selector);
  const zoom = Math.min(1, (half * 2) / 800);
  const place = `translate(800 900) scale(${zoom}) translate(-800 -900)`;
  const ground = (className: string) => group(group(stage, 'ground', place), className);

  const veil = el('rect', { x: -700, y: -200, width: 3000, height: 1300, fill: '#0F1B2E', opacity: 0 }, stage);
  town(ground('town'), (half / zoom) * 0.97);

  // The city, its river, and everything under it move together.
  const world = ground('world');
  bones(world);
  const far = group(world, 'blocks');
  for (const [x, w, h, color, top] of [
    [270, 74, 246, '#2C5478', 'step'], [390, 84, 196, '#2C5478', ''], [626, 74, 210, '#2C5478', 'slant'], [748, 70, 170, '#2C5478', ''],
    [872, 72, 214, '#2C5478', 'step'], [1130, 74, 178, '#2C5478', ''], [1244, 80, 232, '#2C5478', 'slant'], [1364, 70, 184, '#2C5478', ''],
  ] as const) skyBuilding(far, x, w, h, color, top);
  for (const [x, w, h, color, top] of [
    [450, 88, 196, '#7A4552', ''], [566, 84, 256, '#1E3B5C', ''], [1010, 82, 272, '#1E3B5C', ''], [1186, 86, 240, '#2A6468', ''],
    [330, 82, 224, '#1E3B5C', ''], [1300, 88, 192, '#7A4552', ''], [210, 86, 190, '#2A6468', ''], [1420, 84, 232, '#1E3B5C', ''],
    [100, 84, 150, '#1E3B5C', 'slant'], [1524, 88, 164, '#2A6468', 'step'],
  ] as const) skyBuilding(far, x, w, h, color, top);
  const sites = [[690, 104, 148, '#C4564A'], [930, 104, 176, '#3F8790'], [1080, 96, 138, '#D9A441']].map(([x, w, h, color]) => {
    const g = group(world, 'site');
    site(g, x as number, w as number, h as number, color as string);
    return g;
  });

  // The last piece, still on its strings.
  const office = group(world, 'office');
  const officeStrings = el('path', { d: 'M768 480V-900M852 480V-900', stroke: '#D8D0BE', 'stroke-opacity': 0.36, 'stroke-width': 1.6 }, office);
  card('M752 780V486H784V470H836V486H868V780Z', '#E9DFC9', office, { step: 16, wobble: 0.5 });
  let panes = '';
  for (let y = 500; y < 730; y += 25) for (let x = 762; x < 852; x += 25) panes += box(x, y, 20, 17, 2);
  el('path', { d: panes, fill: '#5E7F98' }, office);
  el('path', { d: panes, fill: '#FFD98F', class: 'office-lights', opacity: 0 }, office);
  small(box(790, 742, 40, 38), '#2B4868', office);

  const wire = ([from, to]: [number, number], className: string) => {
    const [a, b] = [PINS[from], PINS[to]];
    const [mx, my] = sag(a, b);
    el('path', { d: `M${a}Q${mx} ${my} ${b}`, class: className, pathLength: 1, 'stroke-dasharray': '1 2', 'stroke-dashoffset': 1, stroke: '#F4E6C4', 'stroke-width': 2.6, fill: 'none' }, world);
  };
  LINKS.forEach((link) => wire(link, 'wire'));
  LAST_LINKS.forEach((link) => wire(link, 'last-wire'));
  PINS.forEach(([x, y], i) => small(circle(x, y, 6), '#D9523F', group(world, i === 5 ? 'last-pin' : 'pin')));

  // Little cars that run along the strings once everything works.
  const lines = [...LINKS, ...LAST_LINKS];
  const cars = [1, 4, 7, 9, 11, 13, 15, 16, 18].map((line, i) => {
    const g = group(world, 'car');
    small(bar([0, 0], [0, 9], 2.6), CREAM, g);
    small(box(-11, 8, 22, 15, 4), ['#D9523F', '#F2C879', '#5FA9B5'][i % 3], g);
    return { g, line, phase: i * 0.37 };
  });
  const clock = { t: 0 };
  const run = () => {
    for (const { g, line, phase } of cars) {
      const [a, b] = lines[line].map((pin) => PINS[pin]);
      const m = sag(a, b);
      const p = 0.5 - 0.5 * Math.cos(clock.t * 0.7 + phase * 3);
      const at = (k: 0 | 1) => (1 - p) ** 2 * a[k] + 2 * p * (1 - p) * m[k] + p * p * b[k];
      g.setAttribute('transform', `translate(${at(0).toFixed(1)} ${at(1).toFixed(1)})`);
    }
  };
  run();

  card(box(-900, 778, 3400, 34), '#8D98A0', world, { step: 34, wobble: 0.7 });
  const river = group(world, 'river');
  card('M-900 836C-400 830 300 842 800 834S2000 842 2500 832V1400H-900Z', '#2E5F86', river, { step: 26 });
  el('path', { d: 'M420 862h60M560 884h44M700 858h70M880 880h54M1010 860h62M1150 884h48M260 880h52M1300 862h60M120 860h50M1440 884h60', stroke: '#8FC0D8', 'stroke-opacity': 0.55, 'stroke-width': 3.4, 'stroke-linecap': 'round' }, river);

  // On the way to the office.
  const street = ground('street');
  const rows = group(street, 'row');
  for (const offset of [-1600, 0, 1600, 3200]) {
    reseed(31);
    [40, 190, 350, 480, 660, 830, 960, 1120, 1290, 1450].forEach((x, i) => {
      if (Math.abs(x + offset - 1600) > 2050) return;
      if (i % 3 === 1) {
        small(bar([x + offset, 784], [x + offset, 590], 7), '#22344A', rows);
        small(bar([x + offset, 592], [x + offset + 34, 592], 6), '#22344A', rows);
        small(box(x + offset + 22, 594, 26, 10, 3), '#F2C879', rows);
      } else tree(rows, x + offset, 784, between(0.75, 1.1), i % 2 ? 'round' : 'pine', ['#2F6152', '#3F7A62', '#28544A'][i % 3]);
    });
  }
  card('M-900 780H4000V990H-900Z', '#22344A', street, { step: 40 });
  const dashes = el('path', { d: Array.from({ length: 31 }, (_, i) => box(-880 + i * 160, 846, 84, 8, 2)).join(''), fill: '#F2E6B8' }, street);
  const pages = group(street, 'pages');
  for (let i = 0; i < 6; i++) {
    const page = group(pages, 'page');
    small(box(-12, -15, 24, 30, 2), '#FBF8F0', page);
    el('path', { d: 'M-7-8H7M-7-2H7M-7 4H3', stroke: '#8FA3B5', 'stroke-width': 1.8 }, page);
    gsap.set(page, { x: 740, y: 660 + (i % 3) * 22, autoAlpha: 0 });
  }
  scooter(group(ground('scooter'), '', 'translate(800 832) scale(1.25)'));

  cafe(ground('cafe'));
  riverbank(ground('bank'));

  const room = ground('desk');
  card('M-900 790C-300 784 400 796 1000 788S2000 796 2500 790V990H-900Z', '#2A4A6E', room, { step: 26 });
  desk(group(room, '', 'translate(800 790) scale(1.15) translate(-800 -790)'));

  const hangTo = { x: 800, y: 900 - 370 * zoom };
  const { drop: tvDrop, piece } = hang(stage, hangTo.x, hangTo.y);
  const tv = group(group(piece, '', `scale(${zoom})`), 'tv');
  television(tv);

  const lift = ground('lift');
  const inside = elevator(lift);
  // Always the same person, looking at what got built, then stepping out into what's next.
  const me = figure(ground('me'), 'steven away', 800, 886, 0.86);

  gsap.set(all('.drop .sway > path:first-child'), { opacity: 0.55 });
  gsap.set(tvDrop, { y: -1300 });
  gsap.set(tv, { svgOrigin: '0 0', scale: 1 });
  gsap.set(all('.tv-bars, .tv-picture, .car, .pin, .last-pin'), { autoAlpha: 0 });
  gsap.set(all('.town'), { y: 520, autoAlpha: 0 });
  // Far enough up to be out of sight on a phone too.
  gsap.set([...all('.block'), ...sites], { y: -1150 / zoom, autoAlpha: 0 });
  gsap.set(office, { y: -1150 / zoom, autoAlpha: 0 });
  gsap.set(world, { svgOrigin: `800 ${STREET}`, scale: 1, y: 420, autoAlpha: 0 });
  gsap.set(street, { y: 420, autoAlpha: 0 });
  gsap.set(all('.scooter'), { x: -1700 });
  gsap.set(all('.cafe, .bank'), { x: -1500 });
  gsap.set(lift, { svgOrigin: '800 640', scale: 3.4, autoAlpha: 0 });
  gsap.set(inside.doors[0], { x: -186 });
  gsap.set(inside.doors[1], { x: 186 });
  gsap.set(me, { svgOrigin: '0 0', y: 240, autoAlpha: 0 });

  let riding = false;
  const spin = { rotation: '+=360', transformOrigin: '50% 50%', ease: 'none' };

  const acts: Act[] = [
    [/sbtlTV is my/i, (tl) => {
      tl.to(all('.desk'), { x: -190, duration: 1.6, ease: 'power2.inOut' }, 0)
        .set(tvDrop, { x: (zoom < 1 ? 230 : 350) * zoom }, 0)
        .to(tvDrop, { y: 0, duration: 1.7, ease: 'back.out(1.1)' }, 0.7)
        .fromTo(tv, { rotation: 9 }, { rotation: 0, duration: 2.4, ease: 'elastic.out(1.2,.3)' }, 1.5)
        // It takes a second to warm up.
        .to(all('.tv-bars'), { keyframes: { autoAlpha: [0, 1, 0.2, 1, 0, 1] }, duration: 0.9 }, 2.9)
        .to(all('.tv-picture'), { autoAlpha: 1, duration: 0.2 }, 4.5);
    }],
    [/500 people/i, (tl) => {
      tl.to(all('.desk'), { y: 640, duration: 1.4, ease: 'power2.in' }, 0)
        .to(veil, { opacity: 0.6, duration: 2.6, ease: 'sine.inOut' }, 0.2)
        .set(all('.town'), { autoAlpha: 1 }, 0.5)
        .to(all('.town'), { y: 0, duration: 2, ease: 'power3.out' }, 0.5)
        // The TV goes up and hangs there like a moon.
        .to(tvDrop, { x: 0.64 * half, y: 372 - hangTo.y, duration: 2.2, ease: 'power2.inOut' }, 0.2)
        .to(tv, { scale: 0.5 + 0.2 * (1 - zoom), duration: 2.2, ease: 'power2.inOut' }, 0.2)
        .to(all('.home-lights.first'), { opacity: 1, duration: 0.5 }, 2.1);
      all('.home-lights.rest').forEach((lights, i) => {
        const row = Number((lights as SVGElement).dataset.row);
        tl.to(lights, { opacity: 1, duration: 0.55, ease: 'steps(3)' }, 2.9 + row * 0.34 + (i % 3) * 0.13);
      });
    }],
    [/accelerated/i, (tl, finished) => {
      tl.to(tvDrop, { y: '-=1300', duration: 1.3, ease: 'power2.in' }, 0)
        .to(all('.town'), { y: 560, duration: 1.4, ease: 'power2.in' }, 0)
        .set(all('.town'), { autoAlpha: 0 }, 1.4)
        .to(veil, { opacity: 0, duration: 2 }, 0.3)
        .set(street, { autoAlpha: 1 }, 0.6)
        .to(street, { y: 0, duration: 1.4, ease: 'power3.out' }, 0.6)
        .to(all('.scooter'), { x: 0, duration: 2.2, ease: 'power2.out' }, 1);
      if (calm()) return;
      const ride = gsap.timeline()
        .to(rows, { x: -1600, duration: 4.4, repeat: -1, ease: 'none' }, 0)
        .to(dashes, { x: -160, duration: 0.44, repeat: -1, ease: 'none' }, 0)
        .to(all('.scooter .wheel'), { ...spin, duration: 0.4, repeat: -1 }, 0)
        .to(all('.scooter > g'), { y: '-=3', duration: 0.13, repeat: -1, yoyo: true, ease: 'sine.inOut' }, 0);
      all('.page').forEach((page, i) => {
        ride.fromTo(page, { x: 742, rotation: 0, autoAlpha: 1 }, { x: 742 - 1100, y: `-=${50 + (i % 3) * 34}`, rotation: -300 - i * 40, duration: 2.6, repeat: -1, repeatDelay: 0.5, ease: 'power1.in', immediateRender: false }, 2 + i * 0.52);
      });
      loops.push(ride);
      // Quicker, and quicker, and quicker.
      loops.push(gsap.fromTo(ride, { timeScale: finished ? 2 : 0.35 }, { timeScale: 2, duration: finished ? 0.1 : 7, ease: 'power1.in' }));
    }],
    [/few basic sites/i, (tl) => {
      tl.to(all('.scooter'), { x: 1700, duration: 1.5, ease: 'power2.in' }, 0)
        .to(pages, { autoAlpha: 0, duration: 0.4 }, 0)
        .to(street, { y: 420, duration: 1.4, ease: 'power2.in' }, 0.7)
        .set(street, { autoAlpha: 0 }, 2.1)
        .set(world, { autoAlpha: 1 }, 1)
        .to(world, { y: 0, duration: 1.4, ease: 'power3.out' }, 1)
        // The street starts low, and would pull the waiting buildings into view.
        .set([...all('.block'), ...sites], { autoAlpha: 1 }, 1.7)
        .to(all('.cafe'), { x: 0, duration: 1.8, ease: 'power3.out' }, 1.2)
        .to(sites, { y: 0, duration: 0.8, stagger: 0.4, ease: 'bounce.out' }, 1.9);
      let at = 3.7;
      const blocks = [...all('.block')];
      // Front and back mixed, each one landing a little sooner than the last.
      blocks.map((block, i) => ({ block, order: (i * 7) % blocks.length })).sort((a, b) => a.order - b.order).forEach(({ block }, i) => {
        tl.to(block, { y: 0, duration: 0.8, ease: 'bounce.out' }, at);
        at += Math.max(0.1, 0.42 - i * 0.035);
      });
      tl.to(all('.pin'), { autoAlpha: 1, duration: 0.1, stagger: 0.05 }, at + 0.4)
        .to(all('.wire'), { attr: { 'stroke-dashoffset': 0 }, duration: 0.7, stagger: 0.13, ease: 'sine.inOut' }, at + 0.6);
    }],
    [/underlying bones/i, (tl) => {
      tl.to(all('.cafe'), { x: -1500, duration: 1.4, ease: 'power2.in' }, 0)
        .to(world, { scale: 0.62, y: -216, duration: 3.4, ease: 'sine.inOut' }, 0.6)
        .to(river, { y: 700, duration: 3, ease: 'sine.inOut' }, 1)
        .set(river, { autoAlpha: 0 }, 4)
        .to(all('.bank'), { x: 0, duration: 2, ease: 'power3.out' }, 2)
        .from(all('.visitor'), { x: '-=260', duration: 0.9, ease: 'power2.out' }, 4.6);
    }],
    [/pay off/i, (tl) => {
      tl.to(all('.bank'), { x: -1500, duration: 1.5, ease: 'power2.in' }, 0)
        .set(river, { autoAlpha: 1 }, 0.3)
        .to(river, { y: 0, duration: 2.4, ease: 'sine.inOut' }, 0.3)
        .to(world, { scale: 1, y: 0, duration: 2.6, ease: 'sine.inOut' }, 0.3)
        .to(veil, { opacity: 0.66, duration: 3, ease: 'sine.inOut' }, 0.6)
        .set(me, { autoAlpha: 1 }, 1.8)
        .to(me, { y: 0, duration: 0.9, ease: 'back.out(1.2)' }, 1.8)
        // Down it comes, right into the space that was left for it.
        .set(office, { autoAlpha: 1 }, 2.4)
        .to(office, { y: -34, duration: 2, ease: 'power2.out' }, 2.4)
        .to(office, { y: 0, duration: 0.22, ease: 'power3.in' }, 4.6)
        .to(officeStrings, { y: -1500, duration: 1.2, ease: 'power2.in' }, 5)
        .to(all('.last-pin'), { autoAlpha: 1, duration: 0.1 }, 4.9)
        .to(all('.last-wire'), { attr: { 'stroke-dashoffset': 0 }, duration: 0.5, ease: 'sine.inOut' }, 5)
        // And everything comes on.
        .to(all('.office-lights'), { opacity: 1, duration: 0.3 }, 5.4)
        .to(all('.block .lit'), { opacity: 1, duration: 0.4, ease: 'steps(3)', stagger: { each: 0.09, from: 'center' } }, 5.6)
        .to(all('.site-light'), { opacity: 1, duration: 0.3, stagger: 0.02 }, 5.6)
        .to(all('.car'), { autoAlpha: 1, duration: 0.4, stagger: 0.12 }, 6.2);
      if (!calm()) loops.push(gsap.to(clock, { t: 3600, duration: 3600, repeat: -1, ease: 'none', onUpdate: run }));
    }],
    [/caught up/i, (tl) => {
      riding = true;
      const count = { floor: 1 };
      tl.set(lift, { autoAlpha: 1 }, 0)
        .to(lift, { scale: 1, duration: 2.2, ease: 'power2.out' }, 0)
        .to(me, { scale: 1.6, duration: 2.2, ease: 'power2.inOut' }, 0)
        .to(inside.doors, { x: 0, duration: 1.7, ease: 'power1.inOut' }, 3)
        .set(world, { autoAlpha: 0 }, 4.8)
        .set(veil, { opacity: 0 }, 4.8)
        // Up past everything. It stops one floor short, and the next page opens the doors.
        .to(count, { floor: 26, duration: 5.4, ease: 'power1.inOut', onUpdate: () => { inside.floor.textContent = String(Math.round(count.floor)); } }, 5)
        .to(inside.crack, { opacity: 0.9, duration: 0.18, repeat: 29, yoyo: true, ease: 'sine.inOut' }, 5);
    }],
  ];

  return direct(stage, {
    loops,
    acts,
    idle: () => {
      sway(stage, loops, 0.6);
      loops.push(gsap.to(all('.steam'), { y: -5, opacity: 0.5, duration: 1.5, repeat: -1, yoyo: true, ease: 'sine.inOut' }));
      loops.push(gsap.to(all('.desk .tail'), { rotation: -8, svgOrigin: '26 -10', duration: 1.6, repeat: -1, yoyo: true, ease: 'sine.inOut' }));
      loops.push(gsap.to(all('.desk .head, .cafe .head'), { rotation: 3, transformOrigin: '50% 100%', duration: 1.9, repeat: -1, yoyo: true, ease: 'sine.inOut' }));
      loops.push(gsap.to(all('.water'), { x: 80, duration: 7, repeat: -1, ease: 'none' }));
    },
    // The umbrella has to be out of sight first.
    arrive: () => gsap.timeline({ delay: 2.4 }).from(all('.desk'), { y: 560, duration: 1.7, ease: 'back.out(.8)' }, 0),
    exit: () => {
      if (!riding) return strike(stage);
      return gsap.timeline()
        .to(inside.doors, { x: 0, duration: 0.3 }, 0)
        .to(lift, { scale: 1, duration: 0.3 }, 0)
        .to(me, { scale: 1.6, duration: 0.3 }, 0)
        .set([world, veil, inside.crack], { autoAlpha: 0 }, 0.3)
        .call(() => { inside.floor.textContent = '27'; }, undefined, 0.4)
        .to(inside.doors[0], { x: -186, duration: 1.2, ease: 'power2.inOut' }, 0.8)
        .to(inside.doors[1], { x: 186, duration: 1.2, ease: 'power2.inOut' }, 0.8)
        .to(lift, { scale: 3.4, duration: 1.5, ease: 'power2.in' }, 1.6)
        .to(me, { scale: 1.1, y: -60, duration: 1.5, ease: 'sine.inOut' }, 1.6)
        .to(me, { autoAlpha: 0, duration: 0.6 }, 2.6);
    },
  });
};
