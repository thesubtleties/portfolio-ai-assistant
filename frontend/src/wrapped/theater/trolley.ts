import { gsap } from 'gsap';
import { calm, direct, type Act } from './direct';
import { between, circle, el, group, hang, mix, random, reseed, star } from './paper';
import { figure, passenger, type Stranger } from './people';
import { plane } from './phoenix';
import { bar, blob, box, card, cloud, small, strike, tree, wheel } from './props';
import type { SceneFactory } from './scene';

const ORANGE = '#D9622B';
const GREEN = '#1F4A3C';
const CREAM = '#F2EADB';

const FRIENDS: Stranger[] = [
  { skin: '#EFC6A8', hair: '#D9B36C', shirt: '#C4564A', long: true },
  { skin: '#E8B998', hair: '#5A3F2E', shirt: '#4F7F6B' },
  { skin: '#EDC4A6', hair: '#6B4630', shirt: '#D9A441', long: true },
  { skin: '#F0CBB0', hair: '#A8562F', shirt: '#4A6FA0' },
  { skin: '#C99570', hair: '#2F2523', shirt: '#E6DFD2' },
  { skin: '#F2CDB4', hair: '#8A3F2B', shirt: '#7A5C94', long: true },
  { skin: '#E6B592', hair: '#C79C58', shirt: '#3F6C78' },
];
/** The two who get off in the rain. */
const LEAVING = [1, 5];
const STAYING = [0, 2, 3, 4, 6];
const SEATS = [80, -20, 30, -70, -170, -120, -220];
/** Where everyone ends up once they've moved in close. */
const CLOSER: Record<number, number> = { 0: 84, 2: 38, 3: -8, 4: -54, 6: -100 };
const MY_SEAT = 132;
const BUS = { x: 740, y: 838 };

const lettering = (g: Element, text: string, x: number, y: number, size: number, fill: string) => {
  el('text', { x, y, 'text-anchor': 'middle', 'font-size': size, 'font-weight': 500, 'font-family': "'Space Grotesk', sans-serif", fill }, g).textContent = text;
};

// ---- Where I live

function neighborhood(g: Element): void {
  // The capitol up on its hill, past the park.
  card('M640 770C700 640 820 604 900 604S1100 650 1160 770Z', '#3F6F5C', g, { step: 16 });
  small('M852 606V566H948V606Z', '#D8D2C2', g);
  for (let x = 860; x <= 942; x += 13) small(bar([x, 604], [x, 572], 5), CREAM, g);
  small('M846 568L900 546L954 568Z', '#C9C2B0', g);
  small(box(890, 512, 20, 38), CREAM, g);
  small('M888 512H912L900 486Z', '#8FA9A0', g);
  // The ballpark lights, and the scoreboard shaped like a guitar.
  for (const x of [1208, 1370]) {
    small(bar([x, 770], [x, 560], 7), '#3A4A50', g);
    small(box(x - 26, 540, 52, 24, 3), '#E9E4D2', g);
  }
  small(blob(1290, 640, 34, 24), '#B5673A', g);
  small(blob(1290, 606, 24, 18), '#B5673A', g);
  small(bar([1290, 600], [1290, 530], 9), '#6B4A3D', g);

  // My building.
  card(box(388, 392, 236, 388), '#9A5A48', g, { step: 18, wobble: 0.6 });
  small(box(380, 384, 252, 14), '#C9BBA6', g);
  for (let floor = 0; floor < 4; floor++) {
    const y = 420 + floor * 86;
    for (const x of [410, 534]) {
      const mine = floor === 0 && x === 534;
      small(box(x, y, 68, 52), '#3A3F4A', g);
      el('path', { d: box(x + 4, y + 4, 60, 44), fill: mine || random() > 0.5 ? '#F3C277' : '#4F5B6B' }, g);
      if (mine) passenger(g, 'steven', x + 34, y + 38, 0.4);
      small(box(x - 6, y + 50, 80, 7), '#2B2D35', g);
      el('path', { d: Array.from({ length: 9 }, (_, i) => `M${x - 3 + i * 9.3} ${y + 32}V${y + 52}`).join('') + `M${x - 6} ${y + 32}H${x + 74}`, stroke: '#2B2D35', 'stroke-width': 2.6 }, g);
    }
  }
  small(box(486, 720, 40, 60), '#3A2E2B', g);

  // The farmers market across the street.
  card(box(884, 676, 296, 104), '#D8CDB6', g, { step: 18, wobble: 0.6 });
  card('M862 684L900 628H1164L1202 684Z', '#5B7F6A', g, { step: 14, wobble: 0.6 });
  small(box(930, 640, 204, 30, 4), CREAM, g);
  lettering(g, 'FARMERS MARKET', 1032, 662, 20, '#2F5F49');
  for (let i = 0; i < 4; i++) {
    const x = 900 + i * 68;
    for (let k = 0; k < 4; k++) small(`M${x + k * 14} 696H${x + k * 14 + 14}V716Q${x + k * 14 + 7} 724 ${x + k * 14} 716Z`, k % 2 ? CREAM : '#C4564A', g);
    small(box(x, 744, 56, 22), '#8C6A4B', g);
    for (let k = 0; k < 6; k++) small(circle(x + 6 + k * 9, 743 - (k % 2) * 5, 6.5), ['#C4452F', '#D9A441', '#6E9A4B', '#D9822F'][i], g);
  }
  tree(g, 700, 784, 0.9, 'round', '#4A7A58');
  tree(g, 820, 784, 0.7, 'round', '#55875F');
}

const firework = (g: Element, x: number, y: number, r: number, color: string) => {
  const burst = group(group(g, '', `translate(${x} ${y})`), 'burst');
  for (let i = 0; i < 14; i++) {
    const angle = (i * Math.PI) / 7;
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    small(bar([cos * r * 0.35, sin * r * 0.35], [cos * r * 0.82, sin * r * 0.82], 4), color, burst);
    small(circle(cos * r, sin * r, 4), CREAM, burst);
  }
};

// ---- Downtown

function pancakes(g: Element, x: number): void {
  card(box(x - 130, 592, 260, 188), '#E3D3B0', g, { step: 16, wobble: 0.6 });
  card(`M${x - 146} 600L${x - 112} 540H${x + 112}L${x + 146} 600Z`, '#7A4A3A', g, { step: 14, wobble: 0.6 });
  small(blob(x, 534, 84, 11), CREAM, g);
  for (let i = 0; i < 5; i++) small(blob(x + (i % 2) * 5 - 2, 522 - i * 14, 64, 10), i % 2 ? '#C98B45' : '#DBA45C', g);
  small(`M${x - 48} 462C${x - 30} 448 ${x + 36} 448 ${x + 50} 462C${x + 52} 486 ${x + 40} 494 ${x + 36} 474C${x + 20} 470 ${x + 6} 500 ${x} 474C${x - 20} 470 ${x - 30} 488 ${x - 48} 462Z`, '#7A3F22', g);
  small(box(x - 13, 442, 26, 14, 3), '#F6DF8E', g);
  small(box(x - 92, 612, 184, 34, 4), '#A8443A', g);
  lettering(g, 'PANCAKES', x, 637, 25, CREAM);
  for (const w of [-104, 48]) {
    small(box(x + w, 668, 58, 62), CREAM, g);
    el('path', { d: box(x + w + 5, 673, 48, 52), fill: '#F0C67C' }, g);
  }
  small(box(x - 24, 678, 48, 102), '#5B3A2E', g);
}

function barbecue(g: Element, x: number): void {
  card(box(x - 116, 640, 232, 140), '#8C5A3E', g, { step: 16, wobble: 0.8 });
  card(`M${x - 134} 650L${x - 104} 604H${x + 104}L${x + 134} 650Z`, '#5E6A6B', g, { step: 14, wobble: 0.6 });
  small(box(x - 62, 540, 124, 58, 6), '#2B2226', g);
  lettering(g, 'BBQ', x, 584, 42, '#F0A33F');
  for (const post of [-40, 40]) small(bar([x + post, 598], [x + post, 612], 6), '#2B2226', g);
  small(box(x - 92, 676, 110, 46), '#F0C67C', g);
  small(box(x + 40, 676, 46, 104), '#3E2A22', g);
  small(`M${x + 130} 744C${x + 130} 722 ${x + 214} 722 ${x + 214} 744V758H${x + 130}Z`, '#2E3036', g);
  for (const leg of [142, 202]) small(bar([x + leg, 758], [x + leg, 782], 6), '#2E3036', g);
  small(bar([x + 200, 728], [x + 200, 684], 11), '#2E3036', g);
  const smoke = group(g, 'smoke');
  for (const [dx, y, r] of [[202, 660, 13], [212, 632, 17], [200, 600, 21]]) small(circle(x + dx, y, r), '#C9CFCC', smoke);
}

function ryman(g: Element, x: number): void {
  card(`M${x - 128} 780V608L${x} 508L${x + 128} 608V780Z`, '#8E4A3B', g, { step: 16, wobble: 0.6 });
  small(`M${x - 140} 614L${x} 502L${x + 140} 614L${x + 132} 622L${x} 518L${x - 132} 622Z`, '#D8CDB6', g);
  small(circle(x, 578, 17), CREAM, g);
  el('path', { d: circle(x, 578, 12), fill: '#F0C67C' }, g);
  for (const w of [-84, -28, 28, 84]) {
    const tall = Math.abs(w) < 50 ? 622 : 650;
    small(`M${x + w - 17} 722V${tall + 16}Q${x + w} ${tall - 14} ${x + w + 17} ${tall + 16}V722Z`, CREAM, g);
    el('path', { d: `M${x + w - 12} 717V${tall + 19}Q${x + w} ${tall - 6} ${x + w + 12} ${tall + 19}V717Z`, fill: '#E9B565' }, g);
  }
  for (const w of [-40, 0, 40]) small(box(x + w - 15, 734, 30, 46), '#5B2F27', g);
}

type Pen = (paths: string, color: string, width?: number) => void;

/** A sign made of glowing tubes. */
const neon = (g: Element): Pen => (d, color, width = 4) => {
  for (const [w, opacity] of [[18, 0.12], [10, 0.24], [width, 1]]) {
    el('path', { d, stroke: w === width ? mix(color, '#ffffff', 0.45) : color, 'stroke-width': w, 'stroke-opacity': opacity, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
  }
};
const neonText = (g: Element, text: string, x: number, y: number, size: number, color: string, down = false) => {
  [...(down ? text : [text])].forEach((part, i) => {
    for (const [w, opacity] of [[12, 0.13], [6, 0.26], [0, 1]]) {
      el('text', {
        x, y: y + i * size * 1.02, 'text-anchor': 'middle', 'font-size': size, 'font-weight': 500, 'font-family': "'Space Grotesk', sans-serif",
        fill: w ? 'none' : mix(color, '#ffffff', 0.45), stroke: color, 'stroke-width': w || 0.6, 'stroke-opacity': opacity, 'stroke-linejoin': 'round',
      }, g).textContent = part;
    }
  });
};

const PINK = '#FF4F8B';
const BLUE = '#48B8FF';
const GOLD = '#FFB23E';
const MINT = '#4FE0A8';
const RED = '#FF5A3C';

/** One bar on Broadway. Its sign goes in a separate layer, so it can glow over the dark. */
const BARS: Array<{ brick: string; height: number; board: [number, number, number, number]; sign: (g: Element, x: number) => void }> = [
  { brick: '#8C4B3C', height: 236, board: [-62, 560, 124, 46], sign: (g, x) => neonText(g, 'LIVE MUSIC', x, 590, 19, BLUE) },
  { brick: '#5E5A66', height: 268, board: [-44, 530, 88, 148], sign: (g, x) => {
    const pen = neon(g);
    pen(`M${x - 24} 546Q${x - 8} 556 ${x + 8} 546L${x + 6} 612C${x + 12} 630 ${x + 32} 632 ${x + 34} 652H${x + 4}L${x} 644L${x - 6} 662H${x - 24}L${x - 22} 616Z`, RED, 4.5);
    pen(`M${x - 8} 572L${x - 4} 582L${x + 3} 583L${x - 2} 588L${x} 596L${x - 8} 591L${x - 16} 596L${x - 14} 588L${x - 19} 583L${x - 12} 582Z`, GOLD, 2.8);
  } },
  { brick: '#A0674A', height: 224, board: [-30, 540, 60, 176], sign: (g, x) => neonText(g, 'BOOTS', x, 570, 30, PINK, true) },
  { brick: '#7B3F3A', height: 256, board: [-70, 556, 140, 82], sign: (g, x) => {
    const pen = neon(g);
    pen(`M${x - 58} 600C${x - 62} 580 ${x - 40} 572 ${x - 28} 582C${x - 18} 588 ${x - 14} 576 ${x - 4} 582C${x + 6} 590 ${x + 6} 610 ${x - 4} 616C${x - 14} 622 ${x - 18} 610 ${x - 28} 616C${x - 42} 626 ${x - 58} 618 ${x - 58} 600Z`, GOLD, 4.5);
    pen(`M${x + 2} 598H${x + 58}M${x + 48} 590V606M${x - 34} 592V606`, BLUE, 4);
  } },
  { brick: '#6A6157', height: 232, board: [-66, 566, 132, 44], sign: (g, x) => neonText(g, 'HONKY TONK', x, 595, 19, MINT) },
  { brick: '#94523F', height: 264, board: [-58, 540, 116, 72], sign: (g, x) => {
    const pen = neon(g);
    pen(`M${x - 48} 592C${x - 26} 604 ${x + 26} 604 ${x + 48} 592C${x + 36} 590 ${x + 26} 586 ${x + 24} 576C${x + 20} 554 ${x + 8} 552 ${x} 560C${x - 8} 552 ${x - 20} 554 ${x - 24} 576C${x - 26} 586 ${x - 36} 590 ${x - 48} 592Z`, PINK, 4.5);
    pen(`M${x - 24} 578Q${x} 588 ${x + 24} 578`, GOLD, 3.4);
  } },
  { brick: '#5B5568', height: 228, board: [-64, 562, 128, 44], sign: (g, x) => neonText(g, 'COLD BEER', x, 591, 20, GOLD) },
];

const BLOCK = 214;
const FIRST_BAR = 1330;

function broadway(walls: Element, signs: Element): void {
  for (let i = 0; i < 11; i++) {
    const { brick, height, board, sign } = BARS[i % BARS.length];
    const x = FIRST_BAR + i * BLOCK;
    const top = 780 - height;
    card(box(x - BLOCK / 2 + 2, top, BLOCK - 4, height), brick, walls, { step: 18, wobble: 0.6 });
    small(box(x - BLOCK / 2 - 2, top - 10, BLOCK + 4, 13), mix(brick, '#ffffff', 0.25), walls);
    for (const w of [-84, 58]) {
      small(box(x + w, top + 26, 30, 44), '#2E2A33', walls);
      el('path', { d: box(x + w + 4, top + 30, 22, 36), fill: i % 3 ? '#E9B565' : '#4A4A58' }, walls);
    }
    small(box(x - 92, 700, 184, 80), '#2E2A33', walls);
    el('path', { d: box(x - 84, 708, 70, 52) + box(x + 26, 708, 58, 52), fill: '#F0B860' }, walls);
    small(box(x - 6, 708, 26, 72), '#7A4A3A', walls);
    small(box(x - 100, 690, 200, 13), mix(brick, '#000000', 0.3), walls);
    small(box(x + board[0], board[1], board[2], board[3], 5), '#1E1B24', walls);
    const lit = group(signs, 'sign');
    sign(lit, x);
    const color = [BLUE, RED, PINK, GOLD, MINT, PINK, GOLD][i % 7];
    el('ellipse', { cx: x, cy: 862, rx: 62, ry: 9, fill: color, opacity: 0, class: 'puddle' }, signs);
    el('ellipse', { cx: x + 16, cy: 884, rx: 40, ry: 6, fill: color, opacity: 0, class: 'puddle' }, signs);
  }
}

const stopSign = (g: Element, x: number) => {
  small(bar([x, 806], [x, 690], 6), '#3A4148', g);
  small(circle(x, 676, 21), GREEN, g);
  small(circle(x, 676, 16), CREAM, g);
  lettering(g, 'STOP', x, 680.5, 11, GREEN);
};

function umbrella(parent: Element, x: number, y: number, scale: number): void {
  const g = group(group(parent, '', `translate(${x} ${y}) scale(${scale})`), 'umbrella');
  small(bar([0, 0], [0, -96], 5), '#3A2E2B', g);
  const canopy = group(g, 'canopy');
  small('M-96-84C-92-140-44-166 0-166S92-140 96-84C84-96 70-96 60-84C46-98 34-98 24-84C10-96-10-96-24-84C-34-98-46-98-60-84C-70-96-84-96-96-84Z', '#C93F3A', canopy);
  small('M-24-84C-24-130-10-160 0-166C10-160 24-130 24-84C10-96-10-96-24-84Z', '#E05A4E', canopy);
  small(bar([0, -166], [0, -178], 5), '#3A2E2B', canopy);
}

// ---- The show

/** Everybody visits, everybody gets the tour, and the right ones stay on in the rain. */
export const trolley: SceneFactory = (stage, { half, tall }) => {
  reseed(61);
  const loops: gsap.core.Animation[] = [];
  const all = (selector: string) => stage.querySelectorAll(selector);
  const zoom = Math.min(1, (half * 2) / 800);
  const place = `translate(800 900) scale(${zoom}) translate(-800 -900)`;
  const ground = (className: string) => group(group(stage, 'ground', place), className);

  // Clouds for later. They hang above everything until it rains.
  const storm = (className: string, side: number, y: number, s: number, color: string) => {
    const { drop, piece } = hang(stage, 800 + side * half, y);
    drop.classList.add('storm', className);
    cloud(piece, s, color);
  };

  const sky = ground('fireworks');
  firework(sky, 1110, 430, 62, '#E8B04E');
  firework(sky, 1230, 372, 50, '#D9705E');
  firework(sky, 990, 366, 44, '#8FC3C4');
  const arrivals = ground('arrivals');
  for (let i = 0; i < 3; i++) plane(group(group(arrivals, '', `translate(${800 + (i - 1) * 40} ${352 + i * 44})`), 'landing', ''), `visit-${i}`);
  all('.landing').forEach((g) => gsap.set(g, { scaleX: -0.2, scaleY: 0.2 }));

  neighborhood(ground('here'));
  const walls = ground('strip');
  const signs = group(group(stage, 'ground', place), 'strip');
  pancakes(walls, 330);
  barbecue(walls, 680);
  ryman(walls, 1064);
  broadway(walls, signs);
  const veil = el('rect', { x: -400, y: -900, width: 2400, height: 2400, fill: '#0E1628', opacity: 0 });
  signs.parentElement!.before(veil);
  stopSign(walls, 2092);

  storm('from-left', -0.62, 392, 1.7, '#4A5468');
  storm('from-right', 0.6, 372, 1.9, '#414B5F');
  storm('from-left', -0.14, 366, 1.3, '#566076');
  storm('from-right', 0.18, 410, 1.2, '#4A5468');

  const street = group(stage, 'ground', place);
  card('M-900 778H2500V822H-900Z', '#A39B8E', street, { step: 40 });
  card('M-900 814H2500V990H-900Z', '#3B414C', street, { step: 40 });
  const dashes = el('path', { d: Array.from({ length: 30 }, (_, i) => box(-1000 + i * 160, 868, 84, 7, 2)).join(''), fill: '#E3BC6C' }, street);
  street.append(...all('.puddle'));
  const wet = group(street, 'strip wet');
  wet.append(...street.querySelectorAll('.puddle'));

  // Friends on the sidewalk, then the one who's waiting further along.
  const curb = ground('curb');
  FRIENDS.slice(0, 6).forEach((friend, i) => {
    const g = figure(curb, friend, 662 + i * 62, 812 + (i % 2) * 8, 0.62, [[-34, -52], [38, -56]]);
    small(box(30, -44, 34, 42, 5), ['#3E7C82', '#A8584E', '#D9A441'][i % 3], g);
    small(bar([42, -44], [40, -56], 4), '#3A3F4A', g);
  });
  const waiting = group(walls, 'waiting');
  figure(waiting, FRIENDS[6], 2050, 812, 0.66, [[-34, -52], [30, -150]]);

  // The trolley, in layers so people can sit inside it.
  const bus = (className: string) => group(group(group(stage, 'ground', place), `bus ${className}`), '', `translate(${BUS.x} ${BUS.y})`);
  const back = bus('bus-back');
  small(box(-292, -150, 470, 96, 6), '#7A4A32', back);
  for (const x of [-280, -170, -60, 50, 160]) small(bar([x, -96], [x, -232], 6), GREEN, back);
  small(bar([-290, -234], [172, -234], 9), GREEN, back);
  el('path', { d: 'M-286-230Q-228-206-170-230T-60-230T50-230T160-230', stroke: '#2E3A36', 'stroke-width': 2, fill: 'none' }, back);
  for (let i = 0; i < 17; i++) el('circle', { cx: -280 + i * 27.5, cy: -227 + Math.abs(Math.sin((i * Math.PI) / 4)) * 11, r: 3.6, fill: '#FFDFA0', class: 'bulb' }, back);

  const riders = bus('riders');
  const seats = FRIENDS.map((friend, i) => passenger(group(riders, `seat-${i}`), friend, SEATS[i], -134, 0.74));
  const me = passenger(group(riders, 'me'), 'steven', MY_SEAT, -140, 0.8);
  small(bar([24, 4], [12, 26], 7), '#2A2C33', me); // the microphone
  small(circle(9, 6, 8), '#8B9099', me);
  small(circle(26, 6, 0.1 + 7), '#E3B08F', me);
  const hat = group(me, 'hat');
  small('M-31-54C-34-78-18-90 0-90S34-78 31-54Z', '#23406B', hat);
  small('M-33-56C-12-64 14-64 38-54C36-46 10-52-33-50Z', '#182C4A', hat);
  small(star(9, 0.45), '#E8B04E', group(hat, '', 'translate(0 -72)'));
  umbrella(group(riders, 'shelter'), 108, -150, 0.98);

  // The same people, for when they leave the ground.
  const flyers = ground('flyers');
  const size = tall ? 0.72 : 0.5; // tall screens have more sky
  const high: [number, number] = [26, -196];
  const low: [number, number] = [-62, -70];
  const chain: Array<Stranger | 'steven'> = [FRIENDS[0], FRIENDS[2], 'steven', FRIENDS[4], FRIENDS[3], FRIENDS[6]];
  const top = tall ? { x: 950, y: 235 } : { x: 896, y: 522 };
  chain.forEach((who, i) => {
    const x = top.x + i * (low[0] - high[0]) * size;
    const y = top.y + i * (low[1] - high[1]) * size;
    const g = group(flyers, `flyer flyer-${i}`);
    figure(g, who, x, y, size, [i === chain.length - 1 ? [-40, -70] : low, high]);
    if (i === 0) umbrella(g, x + high[0] * size, y + high[1] * size + 4, size * 1.5);
  });

  const front = bus('bus-front');
  card('M-300-118H186V-30H-300Z', ORANGE, front, { step: 16, wobble: 0.6, shadowSize: 0.6 });
  small(box(-302, -132, 490, 22, 4), GREEN, front);
  small(box(-300, -44, 598, 20, 4), GREEN, front);
  el('path', { d: 'M-288-98H176M-288-56H176', stroke: '#F0C25E', 'stroke-width': 2.4 }, front);
  lettering(front, 'MUSIC CITY', -64, -67, 29, CREAM);
  // The cab.
  card('M180-30V-236C180-246 188-250 198-250H262C282-250 290-230 294-196L304-118V-30Z', ORANGE, front, { step: 14, wobble: 0.6, shadowSize: 0.6 });
  small('M170-240C176-262 196-268 226-268C266-268 290-256 298-236Z', CREAM, front);
  small('M232-226H266C274-222 278-206 284-140H232Z', '#F3D9A0', front);
  small(box(190, -226, 34, 190, 4), GREEN, front);
  el('path', { d: box(195, -220, 24, 78, 3) + box(195, -134, 24, 88, 3), fill: '#F3D9A0' }, front);
  small(circle(296, -76, 11), '#FFF1C9', front);
  small(box(286, -40, 26, 12, 4), '#2E3036', front);
  el('path', { d: 'M300-82L640-150V-4L300-66Z', fill: '#FFE9B0', opacity: 0, class: 'headlight' }, front);
  wheel(front, -206, -20, 33, '#1E1B20', '#C9BBAA');
  wheel(front, 214, -20, 33, '#1E1B20', '#C9BBAA');

  // The two who leave, seen from the bus.
  const gone = ground('gone');
  LEAVING.forEach((i, k) => figure(gone, { ...FRIENDS[i], away: true }, 446 - k * 46, 824, 0.62));

  const rain = group(group(stage, 'rain', 'rotate(10 800 450)'), 'falling');
  for (let i = 0; i < 100; i++) {
    const [x, y, length] = [between(-150, 1750), between(-1000, 0), between(20, 42)];
    for (const repeat of [0, 1000]) el('path', { d: `M${x} ${y + repeat}V${y + repeat + length}`, stroke: '#BFD3E6', 'stroke-width': 2.4, 'stroke-opacity': 0.55, 'stroke-linecap': 'round' }, rain);
  }

  gsap.set(all('.sway > path:first-child'), { opacity: 0.4 });
  gsap.set(all('.strip'), { x: 1500 });
  gsap.set(all('.bus'), { x: -1900 });
  gsap.set(all('.landing'), { x: 1500, y: -150, rotation: 6 });
  gsap.set(all('.curb .figure'), { y: 150, autoAlpha: 0 });
  gsap.set(all('.riders .passenger'), { y: 100, autoAlpha: 0 });
  gsap.set([hat, ...all('.shelter, .gone, .flyer'), rain], { autoAlpha: 0 });
  gsap.set(all('.shelter .canopy'), { scaleX: 0.12, transformOrigin: '50% 0%' });
  gsap.set(all('.sign'), { opacity: 0.22 });
  gsap.set(all('.storm'), { y: -1200 });
  gsap.set(all('.burst'), { scale: 0, transformOrigin: '50% 50%' });

  /** Pops people up into view, or down out of it. */
  const pop = (tl: gsap.core.Timeline, who: Iterable<Element>, up: boolean, at: number, stagger = 0) => {
    [...who].forEach((person, i) => {
      const start = at + i * stagger;
      if (up) tl.set(person, { autoAlpha: 1 }, start).to(person, { y: 0, duration: 0.45, ease: 'back.out(1.8)' }, start);
      else tl.to(person, { y: 100, duration: 0.4, ease: 'back.in(1.4)' }, start).set(person, { autoAlpha: 0 }, start + 0.4);
    });
  };

  let position = 1500;
  /** Drives on: the town goes by, the wheels turn. */
  const drive = (tl: gsap.core.Timeline, to: number, at: number, duration: number, ease = 'power1.inOut') => {
    const distance = position - to;
    position = to;
    tl.to(all('.strip'), { x: to, duration, ease }, at)
      .to(dashes, { x: `-=${distance % 160}`, duration, ease }, at)
      .to(all('.bus .wheel'), { rotation: `+=${distance * 1.7}`, transformOrigin: '50% 50%', duration, ease }, at)
      .to(all('.bus'), { y: -4, duration: 0.16, repeat: Math.floor(duration / 0.16 / 2) * 2 - 1, yoyo: true, ease: 'sine.inOut' }, at);
  };

  const acts: Act[] = [
    [/tour guide/i, (tl) => {
      const aboard = [0, 1, 2, 3, 4, 5];
      tl.to(all('.bus'), { x: 0, duration: 1.7, ease: 'power2.out' }, 0.2)
        .to(all('.here, .fireworks'), { x: -2100, duration: 3, ease: 'power1.in' }, 3);
      pop(tl, [me], true, 1.4);
      pop(tl, all('.curb .figure'), false, 1.9, 0.12);
      pop(tl, aboard.map((i) => seats[i]), true, 2.1, 0.12);
      drive(tl, -560, 3, 7.4);
    }],
    [/stop by/i, (tl) => {
      drive(tl, -1000, 0.2, 2);
      pop(tl, all('.waiting'), false, 2.6);
      pop(tl, [seats[6]], true, 3);
      tl.to(hat, { autoAlpha: 1, duration: 0.05 }, 3.3)
        .from(hat, { y: -260, rotation: -30, transformOrigin: '50% 50%', duration: 0.7, ease: 'back.out(1.3)' }, 3.3);
    }],
    [/learned a lot/i, (tl) => {
      tl.to(veil, { opacity: 0.62, duration: 2.6, ease: 'sine.inOut' }, 0)
        .to(all('.headlight'), { opacity: 0.2, duration: 1 }, 1.4);
      all('.sign').forEach((sign, i) =>
        tl.to(sign, { keyframes: { opacity: [0.22, 1, 0.35, 1, 0.7, 1] }, duration: 0.8 }, 1.5 + ((i * 5) % 11) * 0.17)
      );
      drive(tl, -1120, 1.6, 5, 'sine.inOut');
    }],
    [/chip on my shoulder/i, (tl) => {
      tl.to(all('.storm'), { y: 0, duration: 2.4, stagger: 0.2, ease: 'power2.out' }, 0)
        .to(rain, { autoAlpha: 1, duration: 2 }, 1.8)
        .to(all('.puddle'), { opacity: 0.32, duration: 2.6 }, 2);
      drive(tl, -1260, 0, 6, 'sine.inOut');
      if (!calm()) loops.push(gsap.to(rain, { y: 1000, duration: 1, repeat: -1, ease: 'none' }));
    }],
    [/hurt you/i, (tl) => {
      drive(tl, -1500, 0, 1.5);
      pop(tl, LEAVING.map((i) => seats[i]), false, 1.4, 0.25);
      tl.set(all('.gone'), { autoAlpha: 1 }, 2)
        .fromTo(all('.gone .figure'), { opacity: 0 }, { opacity: 1, duration: 0.3 }, 2)
        .to(all('.gone'), { x: -1100, duration: 5, ease: 'power1.in' }, 2.2)
        .to(all('.gone .figure'), { y: -6, duration: 0.26, repeat: 17, yoyo: true, ease: 'sine.inOut' }, 2.2);
      // Everyone who's left moves in.
      for (const i of STAYING) tl.to(seats[i], { x: (CLOSER[i] - SEATS[i]) / 0.74, duration: 1.3, ease: 'sine.inOut' }, 4);
      tl.to(all('.shelter'), { autoAlpha: 1, duration: 0.2 }, 5)
        .to(all('.shelter .canopy'), { scaleX: 1, duration: 0.6, ease: 'back.out(2)' }, 5.1);
    }],
    [/count on/i, (tl) => {
      const lift = (i: number, at: number) => {
        const x = top.x + i * (low[0] - high[0]) * size;
        const y = top.y + i * (low[1] - high[1]) * size;
        const from = [CLOSER[0], CLOSER[2], MY_SEAT, CLOSER[4], CLOSER[3], CLOSER[6]][i];
        const seat = [seats[0], seats[2], me, seats[4], seats[3], seats[6]][i];
        tl.set(seat, { autoAlpha: 0 }, at)
          .set(all(`.flyer-${i}`), { autoAlpha: 1 }, at)
          .fromTo(all(`.flyer-${i}`), { x: BUS.x + from - x, y: BUS.y - 70 - y }, { x: 0, y: 0, duration: 2.6, ease: 'sine.inOut' }, at);
      };
      tl.to(rain, { autoAlpha: 0, duration: 1.6 }, 0)
        .to(all('.from-left'), { x: -1500, duration: 3.4, ease: 'sine.inOut' }, 0.4)
        .to(all('.from-right'), { x: 1500, duration: 3.4, ease: 'sine.inOut' }, 0.4)
        .to(veil, { opacity: 0.2, duration: 3 }, 0.6)
        .to(all('.sign'), { opacity: 0.5, duration: 2 }, 1)
        .to(all('.puddle'), { opacity: 0, duration: 2 }, 0.6)
        .set(all('.shelter'), { autoAlpha: 0 }, 1.5);
      // Held up...
      lift(0, 1.5);
      lift(1, 2.2);
      lift(2, 2.9);
      // ...and holding someone up.
      lift(3, 5.2);
      lift(4, 5.9);
      lift(5, 6.6);
      tl.to(all('.bus'), { x: 1900, duration: 3.2, ease: 'power2.in' }, 8.2)
        .to(all('.bus .wheel'), { rotation: '+=1500', transformOrigin: '50% 50%', duration: 3.2, ease: 'power2.in' }, 8.2)
        .to(all('.headlight'), { opacity: 0, duration: 1 }, 1)
        // Then the town drops away, and it's only them and the sky.
        .to(all('.strip'), { y: 620, duration: 3, ease: 'sine.in' }, 9)
        .to(street, { y: 300, duration: 2.4, ease: 'sine.in' }, 9.8)
        .to(veil, { opacity: 0, duration: 2.4 }, 9);
    }],
  ];

  return direct(stage, {
    loops,
    acts,
    idle: () => {
      loops.push(gsap.to(all('.bulb'), { opacity: 0.4, duration: 0.8, repeat: -1, yoyo: true, stagger: { each: 0.19 }, ease: 'sine.inOut' }));
      loops.push(gsap.to(all('.riders .stranger'), { rotation: 3, transformOrigin: '50% 100%', duration: 1.1, repeat: -1, yoyo: true, stagger: 0.23, ease: 'sine.inOut' }));
      loops.push(gsap.to(all('.smoke path'), { y: -12, duration: 1.8, repeat: -1, yoyo: true, stagger: 0.1, ease: 'sine.inOut' }));
      loops.push(gsap.fromTo(flyers, { y: -7 }, { y: 7, rotation: 1.2, transformOrigin: '50% 0%', duration: 2.8, repeat: -1, yoyo: true, ease: 'sine.inOut' }));
      all('.burst').forEach((burst, i) =>
        loops.push(gsap.timeline({ repeat: -1, delay: 3 + i * 1.1, repeatDelay: 1.2 })
          .fromTo(burst, { scale: 0, opacity: 1 }, { scale: 1, duration: 0.7, ease: 'power3.out' })
          .to(burst, { opacity: 0, y: 14, duration: 1.3, ease: 'sine.in' }))
      );
    },
    arrive: () =>
      gsap.timeline({ delay: 1 })
        .from(street, { y: 300, duration: 1.1, ease: 'power3.out' }, 0)
        .from(all('.here'), { y: 520, duration: 1.4, ease: 'back.out(1.05)' }, 0.3)
        .to(all('.landing'), { x: -1500, y: 150, duration: 4.2, stagger: 1, ease: 'none' }, 1.2)
        .to(all('.curb .figure'), { y: 0, autoAlpha: 1, duration: 0.5, stagger: 0.55, ease: 'back.out(1.8)' }, 2.6),
    // They just keep going up.
    exit: () => {
      const tl = gsap.timeline();
      tl.to(flyers, { y: -1300, duration: 3, ease: 'sine.in' }, 0);
      strike(stage, () => {});
      return tl;
    },
  });
};
