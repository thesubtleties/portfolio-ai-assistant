import { gsap } from 'gsap';
import { lettering, television } from './building';
import { cat, catFromBehind, type CatName } from './cats';
import { DIGITS } from './digits';
import { calm, direct, recolor, type Act } from './direct';
import { createFireworks } from './fireworks';
import { motorcycle } from './nashville';
import { addGlitter, between, circle, cut, el, glitter, group, hang, mix, random, reseed, shadow, star, type Glitter } from './paper';
import { dancer, passenger, seated, stranger, type Stranger } from './people';
import { bar, box, card, small, tree } from './props';
import { projection } from './projection';
import type { Scene, SceneFactory } from './scene';
import { scribble } from './scribble';
import { statue } from './statue';
import { FRIENDS, STAYING } from './trolley';

const CREAM = '#F2EADB';
const WOOD = '#9A7050';
export const PARTY_GLITTER: Glitter[] = ['gold', 'pink', 'teal', 'violet'];
/** Two beats of the song. */
const BEAT = 60 / 77.5;
const STAGE = { left: -330, right: 1990, floor: 780, edge: 905, middle: 830 };
/** Where the front row stands, on the canvas. */
const FRONT = 842;

const PALETTE = {
  skin: ['#EFC6A8', '#E8B998', '#F0CBB0', '#C99570', '#EDC4A6', '#A8714E', '#E6B592', '#7E5138'],
  hair: ['#5A3F2E', '#2F2523', '#D9B36C', '#8A3F2B', '#6B4630', '#C79C58', '#3A2C2A', '#B9B2A8'],
  shirt: ['#C4564A', '#4F7F6B', '#D9A441', '#4A6FA0', '#7A5C94', '#3F6C78', '#E6DFD2', '#B9673F', '#5E9B8B'],
};
const pick = <T,>(from: T[]) => from[Math.floor(random() * from.length)];
const someone = (): Stranger => ({ skin: pick(PALETTE.skin), hair: pick(PALETTE.hair), shirt: pick(PALETTE.shirt), long: random() > 0.5 });

// ---- The props

/** Where things go, marked in tape, the way stages do it. */
const tape = (g: Element, x: number, y: number, color: string) =>
  el('path', { d: `M${x - 11} ${y - 5}L${x + 11} ${y + 5}M${x + 11} ${y - 5}L${x - 11} ${y + 5}`, stroke: color, 'stroke-width': 4.5, 'stroke-opacity': 0.75 }, g);

const brace = (g: Element, x: number, y: number, height: number, side: number) => {
  small(bar([x, y - height], [x + side * height * 0.42, y], 7), WOOD, g);
  small(bar([x + side * 4, y - 3], [x + side * height * 0.42, y - 3], 7), WOOD, g);
};

function whiteboard(g: Element) {
  for (const x of [-96, 96]) {
    small(bar([x, -4], [x, -250], 7), '#6F7780', g);
    small(bar([x - 20, -8], [x + 20, -8], 7), '#6F7780', g);
    for (const wheel of [-18, 18]) small(circle(x + wheel, -2, 5), '#2B2C33', g);
  }
  card(box(-118, -252, 236, 150, 6), '#8C949B', g, { step: 12, wobble: 0.5 });
  small(box(-110, -244, 220, 134, 3), '#FDFCF8', g);
  const words = scribble(g, ['We’re All', 'Gonna', 'Make It'], -205, 42, 0.36);
  // Two gears that finally fit.
  for (const [x, y, r, color] of [[152, -138, 34, '#C98B45'], [197, -92, 24, '#5E8794']] as const) {
    const gear = group(group(g, '', `translate(${x} ${y})`), 'gear');
    small(star(r + 7, 0.8, 10), color, gear);
    small(circle(0, 0, r * 0.72), mix(color, '#ffffff', 0.12), gear);
    small(circle(0, 0, r * 0.24), '#4B3A30', gear);
  }
  small(bar([152, -138], [152, -4], 7), '#6F7780', g);
  small(bar([197, -92], [197, -4], 7), '#6F7780', g);
  return words;
}

function house(g: Element): void {
  brace(g, 96, 0, 120, 1);
  card(box(-96, -124, 192, 124), '#C9765A', g, { step: 14, wobble: 0.6 });
  card('M-116-118L0-206L116-118Z', '#4F5F6E', g, { step: 12, wobble: 0.6 });
  small(box(52, -196, 22, 44), '#8A5243', g);
  small(box(-18, -72, 38, 72, 3), '#3F6B5C', g);
  small(circle(11, -34, 3.4), '#F2C879', g);
  for (const x of [-78, 38]) {
    small(box(x, -86, 42, 42), CREAM, g);
    el('path', { d: box(x + 5, -81, 32, 32), fill: '#F6CB79', class: 'window' }, g);
    el('path', { d: `M${x + 21} ${-81}v32M${x + 5} ${-65}h32`, stroke: CREAM, 'stroke-width': 3 }, g);
  }
  // String lights, out to a post.
  small(bar([-196, 0], [-196, -150], 7), WOOD, g);
  el('path', { d: 'M-196-146Q-150-104-104-120', stroke: '#5B4A42', 'stroke-width': 2.4, fill: 'none' }, g);
  const bulbs = group(g, 'bulbs');
  for (const [x, y] of [[-180, -130], [-162, -119], [-144, -113], [-126, -113]]) el('path', { d: circle(x, y, 5.5), fill: '#F3BE57' }, bulbs);
}

function mountains(g: Element): void {
  brace(g, 214, 0, 190, 1);
  card('M-40 0L96-226L140-176L168-196L262 0Z', '#7F95A6', g, { step: 14, wobble: 1 });
  small('M96-226L140-176L152-184L140-152L118-168L100-146L84-170L66-176Z', '#F7F6F1', g);
  card('M-262 0L-96-306L-52-240L-24-262L108 0Z', '#5F7C90', g, { step: 14, wobble: 1 });
  small('M-96-306L-52-240L-40-249L-46-206L-72-222L-92-194L-112-222L-138-228Z', '#FBFAF6', g);
  for (const [x, s, kind] of [[-222, 0.62, 'pine'], [-176, 0.8, 'pine'], [150, 0.7, 'pine'], [196, 0.55, 'pine']] as const) tree(g, x, 6, s, kind, '#3F7356');
}

function river(g: Element): void {
  // Strips of blue cloth, the kind two people shake from the sides.
  ['#4E9CC4', '#6FB3D3', '#3F86AE'].forEach((color, i) => {
    let d = `M-230 ${i * 15}`;
    for (let x = -230; x < 230; x += 46) d += `q11.5-13 23 0t23 0`;
    small(`${d}V${i * 15 + 22}H-230Z`, color, group(g, 'wave'));
  });
}

function gym(g: Element): void {
  small(box(-150, -8, 300, 10, 3), '#3A3C45', g);
  for (const x of [-116, 116]) small(bar([x, -4], [x, -222], 11), '#4A4E59', g);
  small(bar([-116, -218], [116, -218], 9), '#4A4E59', g);
  small(bar([-128, -58], [128, -58], 7), '#4A4E59', g);
  [-92, -34, 34, 92].forEach((x, i) => {
    const weight = group(group(g, '', `translate(${x} -72)`), 'weight');
    const r = 9 + i * 1.6;
    small(bar([-13, 0], [13, 0], 6), '#9AA3AE', weight);
    for (const side of [-1, 1]) small(box(side * 17 - 6, -r, 12, r * 2, 3), ['#C4564A', '#D9A441', '#4F7F6B', '#4A6FA0'][i], weight);
  });
}

function redUmbrella(g: Element): void {
  small(bar([0, 14], [0, -62], 4.5), '#5B4632', g);
  const top = group(g, 'canopy');
  small('M-62-58C-58-116 58-116 62-58Q52-67 41-58Q31-67 21-58Q10-67 0-58Q-10-67-21-58Q-31-67-41-58Q-52-67-62-58Z', '#C73E3A', top);
  small('M-21-58C-19-88-9-100 0-102C9-100 19-88 21-58Q10-67 0-58Q-10-67-21-58Z', '#D9625C', top);
}

function barbell(g: Element): void {
  small(bar([-92, 0], [92, 0], 6), '#8D969F', g);
  for (const side of [-1, 1]) {
    small(box(side * 72 - 7, -29, 14, 58, 4), '#2F333C', g);
    small(box(side * 86 - 5, -21, 10, 42, 4), '#C4564A', g);
  }
}

/** Points along a digit's edge. Worked out by hand, because asking the browser takes long enough to notice. */
function outline(d: string, gap: number): Array<[number, number]> {
  const spots: Array<[number, number]> = [];
  let [x, y, startX, startY] = [0, 0, 0, 0];
  for (const [, command, rest] of d.matchAll(/([MLHVQZ])([^MLHVQZ]*)/g)) {
    const n = (rest.match(/-?[\d.]+/g) ?? []).map(Number);
    if (command === 'M') {
      [x, y] = [startX, startY] = [n[0], n[1]];
      continue;
    }
    // Straight lines are curves that don't bend.
    const curves: number[][] = [];
    if (command === 'Q') for (let i = 0; i < n.length; i += 4) curves.push(n.slice(i, i + 4));
    else {
      const [u, v] = command === 'H' ? [n[0], y] : command === 'V' ? [x, n[0]] : command === 'L' ? n : [startX, startY];
      curves.push([(x + u) / 2, (y + v) / 2, u, v]);
    }
    for (const [cx, cy, u, v] of curves) {
      const steps = Math.max(1, Math.round((Math.hypot(cx - x, cy - y) + Math.hypot(u - cx, v - cy)) / gap));
      for (let i = 0; i < steps; i++) {
        const p = i / steps;
        spots.push([(1 - p) ** 2 * x + 2 * p * (1 - p) * cx + p * p * u, (1 - p) ** 2 * y + 2 * p * (1 - p) * cy + p * p * v]);
      }
      [x, y] = [u, v];
    }
  }
  return spots;
}

// ---- The crowd

type Fan = 'mom' | CatName | Stranger;
interface Watcher {
  spot: SVGGElement;
  hop: SVGGElement;
  turn: SVGGElement;
  back: SVGGElement;
  front: SVGGElement;
  arms: SVGGElement[];
  x: number;
}

const MOM: Stranger = { skin: '#E8B99C', hair: '#2B272B', shirt: '#7C3A4A', long: true };
const dim = (color: string, amount: number) => mix(color, '#1A2140', amount);

/** Someone in the crowd, watching the stage. They have a front too, for when they turn around. */
function watcher(parent: Element, who: Fan, x: number, y: number, scale: number, dark: number): Watcher {
  const spot = group(group(parent, '', `translate(${x} ${y})`), 'watcher');
  const hop = group(spot, 'hop');
  const turn = group(group(hop, '', `scale(${scale})`), 'turn');
  if (typeof who === 'string' && who !== 'mom') {
    small(box(-50, 34, 100, 60, 4), '#2F333F', turn);
    small(box(-50, 34, 100, 9), '#59606E', turn);
    const back = group(turn);
    const front = group(turn, 'front');
    catFromBehind(back, who, 0, 36, 0.92);
    cat(front, who, 0, 36, 0.92);
    return { spot, hop, turn, back, front, arms: [], x };
  }
  const look = who === 'mom' ? MOM : (who as Stranger);
  const faded = { ...look, skin: dim(look.skin, dark), hair: dim(look.hair, dark), shirt: dim(look.shirt, dark) };
  const arms = [-1, 1].map((side) => {
    const arm = group(group(turn, '', `translate(${side * 27} 26)`), 'arm');
    small(bar([0, 0], [side * 4, 54], 14), mix(faded.shirt, '#ffffff', 0.1), arm);
    small(circle(side * 4, 58, 8), faded.skin, arm);
    return arm;
  });
  const back = group(turn);
  small('M-31 90V22C-29 8-15 4 0 4S29 8 31 22V90Z', faded.shirt, back);
  stranger(back, { ...faded, away: true }, 0, 0, 1);
  const front = group(turn, 'front');
  passenger(front, who === 'mom' ? 'momNow' : look, 0, 0, 1);
  return { spot, hop, turn, back, front, arms, x };
}

/** A blank canvas, everything I hope for, and what it was all along. */
export const finale: SceneFactory = (stage, { half, tall }): Scene => {
  reseed(207);
  addGlitter(stage, PARTY_GLITTER);
  const loops: gsap.core.Animation[] = [];
  const all = (selector: string) => stage.querySelectorAll(selector);
  const zoom = Math.min(1, (half * 2) / 800);
  const place = `translate(800 900) scale(${zoom}) translate(-800 -900)`;
  const above = 1500 / zoom; // out of sight, even on a phone
  const reach = half / zoom;
  const still = calm();

  // ---- The night, which nobody sees until the end

  const sky = group(stage, 'sky');
  const moon = group(group(sky, '', `translate(${800 + (tall ? 0.62 : 0.8) * half} ${tall ? 330 : 190})`), 'moon');
  small(circle(0, 0, tall ? 34 : 44), '#F4E9CB', moon);
  el('path', { d: circle(-12, -10, 8) + circle(14, 8, 6) + circle(-4, 18, 4), fill: '#DCCFA8', 'fill-opacity': 0.6 }, moon);
  for (let i = 0; i < 34; i++) {
    const [x, y] = [800 + between(-1, 1) * half, between(30, tall ? 620 : 540)];
    small(star(between(3, 6.5), 0.36, 4), '#F6E7C4', group(group(sky, '', `translate(${x} ${y})`), 'tiny'));
  }

  // ---- The canvas, and everything on it

  const world = group(group(stage, 'ground', place), 'world');
  const cloth = group(world, 'cloth');
  card(box(-300, 172, 2260, 616), '#F8F9FA', cloth, { step: 40, wobble: 0.9 });
  const horizon = group(world, 'horizon');
  card('M-3200 780H4800V1700H-3200Z', '#EAE5DA', horizon, { step: 60, wobble: 0.8 });
  card(box(STAGE.left, STAGE.edge - 4, STAGE.right - STAGE.left, 96), '#6A4B3C', world, { step: 40, wobble: 0.7 });
  for (let x = STAGE.left + 60; x < STAGE.right; x += 116) el('path', { d: `M${x} ${STAGE.edge + 8}V${STAGE.edge + 86}`, stroke: '#4B3429', 'stroke-width': 3 }, world);
  card(box(STAGE.left, STAGE.floor, STAGE.right - STAGE.left, STAGE.edge - STAGE.floor), '#EAE5DA', group(world, 'boards'), { step: 40, wobble: 0.7 });
  const marks = group(world, 'marks');
  for (const [x, y, color] of [[480, 868, '#C4564A'], [1010, 872, '#4A6FA0'], [1300, 866, '#D9A441'], [250, 878, '#4F7F6B'], [1650, 870, '#C4564A'], [700, 878, '#D9A441']] as const) tape(marks, x, y, color);

  // What's left playing on the big screen once everyone has gone home.
  const screenSky = group(world, 'screen-sky');
  const farStars = Array.from({ length: 58 }, () => {
    const g = group(group(screenSky, '', `translate(${between(-270, 1930)} ${between(190, 690)})`), 'far-star');
    el('path', { d: star(between(3.4, 7.4), 0.36, 4), fill: '#FFF6DC' }, g);
    return g;
  });

  // The two of them.
  const ghosts = projection(world);

  // 2027, in glitter like the cover, but dressed for a party. It hangs on either side of them.
  const whole = Math.max(0.44, Math.min(0.6, (reach * 2 * 0.86) / (STAGE.right - STAGE.left)));
  const numbers = group(world, 'numbers');
  const shown = reach / whole; // how much of the stage we'll see on each side of its middle
  const middles = [Math.max(110, STAGE.middle - shown + 220), Math.min(1640, STAGE.middle + shown - 205)];
  [['2', 'pink', 0, -1], ['0', 'teal', 0, 1], ['2', 'gold', 1, -1], ['7', 'violet', 1, 1]].forEach(([digit, color, side, spot], i) => {
    const { d, w } = DIGITS[digit as string];
    const scale = 1.08;
    const x = middles[side as number] + (spot as number) * (side ? 92 : 106);
    const { drop, piece } = hang(numbers, x, 440 + [0, 12, -6, 8][i], [[-w * 0.24, -200], [w * 0.24, -200]]);
    drop.classList.add('number');
    // Tied to the lighting rig, so nothing crosses the words.
    piece.querySelectorAll('path').forEach((string, k) => string.setAttribute('d', `M${(k ? 1 : -1) * w * 0.24} -200V-282`));
    const g = group(piece, '', `scale(${scale}) translate(${-w / 2} 0)`);
    const shape = cut(d, 8, 0.5);
    shadow(shape, g, 0.8);
    el('path', { d: shape, fill: '#FFFDF8', stroke: '#FFFDF8', 'stroke-width': 15, 'stroke-linejoin': 'round' }, g);
    glitter(shape, color as Glitter, g, 0.1);
  });

  const prop = (name: string, x: number, y: number, scale = 1) => group(group(group(world, '', `translate(${x} ${y}) scale(${scale})`), name), 'hopper');
  mountains(prop('mountains', 60, 790));
  river(prop('river', 40, 806));
  house(prop('house', 1530, 792, 1.05));
  gym(prop('gym', 1790, 796));
  const words = whiteboard(prop('board', 480, 796));
  words.show(0, 0);

  const { drop: tvDrop, piece: tvPiece } = hang(world, 1080, 462);
  const tvString = tvPiece.querySelector('path')!;
  tvString.setAttribute('stroke-opacity', '0.4');
  television(tvPiece);
  // What it's headed for next: a little stick, and a little box.
  const stick = group(group(tvPiece, '', 'translate(150 108)'), 'stick');
  small(box(0, -9, 46, 18, 5), '#2B2C33', stick);
  small(box(-12, -5, 13, 10, 1), '#B9C0C6', stick);
  const tinyBox = group(group(world, '', 'translate(1080 790)'), 'tiny-box');
  small(box(-34, -58, 68, 58, 3), WOOD, tinyBox);
  small(box(-26, -78, 52, 20, 7), '#2B2C33', tinyBox);
  el('path', { d: circle(16, -68, 2.6), fill: '#9ADBE4' }, tinyBox);
  // The price tag, and the scissors.
  const tagLine = el('path', { d: 'M-128 196Q-134 214-130 230', stroke: '#8A7A66', 'stroke-width': 2.6, fill: 'none' }, tvPiece);
  const tag = group(group(tvPiece, '', 'translate(-130 228)'), 'tag');
  card('M0 0L30 20V68H-30V20Z', '#F6DFA0', tag, { step: 7, wobble: 0.5, shadowSize: 0.5 });
  el('path', { d: circle(0, 13, 4.5), fill: '#8A6A3A' }, tag);
  lettering(tag, '$9.99', 0, 52, 20, '#7A3B2A');
  const scissors = group(group(tvPiece, '', 'translate(-130 214)'), 'scissors');
  const blades = [-1, 1].map((side) => {
    const blade = group(scissors, 'blade');
    small(`M-4-4L52 ${-side * 3}L-4 5Z`, '#C3CAD0', blade);
    el('path', { d: circle(-26, side * 13, 11), fill: 'none', stroke: '#C4564A', 'stroke-width': 7 }, blade);
    small(bar([-4, 0], [-17, side * 9], 7), '#C4564A', blade);
    return blade;
  });

  const marble = prop('statue', 1300, 806, 0.98);
  const statueStrings = el('path', { d: 'M-40-300V-3000M40-300V-3000', stroke: '#9b907c', 'stroke-opacity': 0.6, 'stroke-width': 1.8 }, marble);
  const him = statue(marble);

  // Three blocks: first steps to climb, then somewhere for other people to stand.
  const blocks = ([['#B9794A', 712, 52, '3'], ['#BFC4C8', 800, 80, '2'], ['#D9B24A', 888, 112, '1']] as const).map(([metal, x, height, place]) => {
    const g = group(group(world, '', `translate(${x} 806)`), 'block');
    const face = group(g, 'face');
    card(box(-44, -height, 88, height, 3), '#D8C6A4', face, { step: 12, wobble: 0.6 });
    const number = lettering(g, place, 0, -height / 2 + 12, 34, '#5B4632');
    return { g, face, number, metal, height };
  });

  const winners = [{ skin: '#EDC4A6', hair: '#3A2C2A', shirt: '#5E9B8B' }, { skin: '#A8714E', hair: '#2F2523', shirt: '#E6DFD2' }, { skin: '#F0CBB0', hair: '#8A3F2B', shirt: '#3F6C78', long: true }]
    .map((look, i) => dancer(world, look, [800, 712, 888][i], 806 - [112, 80, 52][i], 0.74));
  const newFriends = [{ skin: '#E6B592', hair: '#C79C58', shirt: '#4A6FA0' }, { skin: '#8A5A3E', hair: '#2B2224', shirt: '#D9784A', long: true }].map((look, i) => dancer(world, look, 1120 + i * 84, FRONT + 4, 0.8));

  const bike = [false, true].map((ridden) => {
    const g = group(group(world, '', 'translate(250 852) scale(.86)'), ridden ? 'ridden' : 'parked');
    if (!ridden) small(bar([-10, -30], [-26, 0], 6), '#6F6A78', g);
    el('path', { d: 'M104-134L420-190V-20L104-126Z', fill: '#FFE9B0', opacity: 0, class: 'headlight' }, g);
    motorcycle(g, ridden);
    return g;
  });
  const pi = group(group(world, '', `translate(1400 ${FRONT})`), 'my-cat');
  cat(pi, 'pi', 0, 0, 0.66);

  // Me: facing you, or facing everything I made.
  const meSpot = group(group(world, '', `translate(0 ${FRONT})`), 'me');
  const mePop = group(meSpot);
  // Held up in my right hand, when I need it.
  const brolly = group(group(mePop, '', 'translate(28 -124)'), 'brolly');
  redUmbrella(brolly);
  const meFront = dancer(mePop, 'steven', 0, 0, 0.84);
  const meBack = dancer(mePop, 'steven away', 0, 0, 0.84);
  // The bar goes up in front of me and ends up over my head, so there's one on each side.
  const barBehind = group(mePop, 'barbell');
  barbell(barBehind);
  mePop.insertBefore(barBehind, mePop.firstChild);
  const barFront = group(mePop, 'barbell');
  barbell(barFront);
  mePop.insertBefore(barFront, meFront.spot.parentElement!.nextSibling);
  const press = { y: -8, tilt: 0, held: 0 };
  /** Puts the bar where it should be, and both hands on it. */
  const holdBar = () => {
    const over = press.y < -104;
    for (const [bar, shown] of [[barFront, !over], [barBehind, over]] as const) {
      bar.setAttribute('transform', `translate(0 ${press.y}) rotate(${press.tilt})`);
      bar.style.visibility = shown && press.held > -1 ? 'inherit' : 'hidden';
    }
    if (!press.held) return;
    const turn = (press.tilt * Math.PI) / 180;
    meFront.arms.forEach((arm, i) => {
      const side = i ? 1 : -1;
      // From shoulder to grip, in the arm's own sizes. At rest it points down and slightly out.
      const x = (side * 43 * Math.cos(turn)) / 0.84 - side * 21;
      const y = (press.y + side * 43 * Math.sin(turn)) / 0.84 + 99;
      const rest = Math.atan2(48, side * 13);
      const angle = ((Math.atan2(y, x) - rest) * 180) / Math.PI;
      gsap.set(arm, { rotation: side < 0 && angle < -90 ? angle + 360 : angle, scale: Math.hypot(x, y) / Math.hypot(13, 48) });
    });
  };

  // ---- What it was all along

  const rig = group(world, 'rig');
  let lattice = '';
  for (let x = -350; x < 2000; x += 47) lattice += `M${x} 118L${x + 23.5} 158L${x + 47} 118`;
  for (const x of [-350, 2010]) {
    small(bar([x - 17, 985], [x - 17, 120], 8), '#4A5064', rig);
    small(bar([x + 17, 985], [x + 17, 120], 8), '#4A5064', rig);
    for (let y = 120; y < 960; y += 40) lattice += `M${x - 17} ${y}L${x + 17} ${y + 20}L${x - 17} ${y + 40}`;
  }
  el('path', { d: lattice, stroke: '#4A5064', 'stroke-width': 4.5, fill: 'none' }, rig);
  card(box(-372, 110, 2404, 9), '#5B6278', rig, { step: 40, wobble: 0.4, shadowSize: 0.4 });
  card(box(-372, 156, 2404, 9), '#5B6278', rig, { step: 40, wobble: 0.4, shadowSize: 0.4 });
  for (const x of [-250, 1910]) {
    const speaker = group(group(rig, '', `translate(${x} 790)`), 'speaker');
    card(box(-58, -286, 116, 286, 5), '#23263A', speaker, { step: 14, wobble: 0.5 });
    for (const y of [-226, -140, -54]) {
      small(circle(0, y, 36), '#3A3F58', speaker);
      small(circle(0, y, 14), '#565D7A', speaker);
    }
  }
  // Maggie always finds the top of a screen.
  const maggie = group(group(tvPiece, '', 'translate(98 16)'), 'maggie-spot');
  cat(maggie, 'maggie', 0, 0, 0.6);

  const shade = el('rect', { x: -302, y: 170, width: 2264, height: 832, fill: '#0B1024', opacity: 0 }, world);
  const defs = el('defs', {}, stage);
  const COLORS = ['#FF5FA2', '#58D3E8', '#FFC857', '#A77BFF', '#5DE0A0'];
  COLORS.concat('#FFE3B0').forEach((color, i) => {
    const fade = el('linearGradient', { id: `beam-${i}`, x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    for (const [offset, alpha] of [[0, 0.62], [0.55, 0.2], [1, 0]]) el('stop', { offset, 'stop-color': color, 'stop-opacity': alpha }, fade);
  });
  const lights = group(world, 'lights');
  const beams = Array.from({ length: 10 }, (_, i) => {
    const g = group(lights, '', `translate(${-140 + i * 216} 176)`);
    const beam = group(g, 'beam');
    el('path', { d: 'M-8 0H8L112 760H-112Z', fill: `url(#beam-${i % 5})`, class: 'tint' }, beam);
    el('path', { d: 'M-8 0H8L112 760H-112Z', fill: 'url(#beam-5)', opacity: 0, class: 'white' }, beam);
    small(box(-15, -14, 30, 26, 5), '#2B2F42', g);
    return beam;
  });

  // Sitting on the edge of it, at the very end.
  const edge = group(world, 'edge');
  const lamp = el('radialGradient', { id: 'last-light' }, defs);
  for (const [offset, alpha] of [[0, 0.5], [0.5, 0.2], [1, 0]]) el('stop', { offset, 'stop-color': '#FFCB80', 'stop-opacity': alpha }, lamp);
  el('ellipse', { cx: 828, cy: 880, rx: 330, ry: 150, fill: 'url(#last-light)' }, edge);
  card(box(STAGE.left, 902, STAGE.right - STAGE.left, 13), '#5C4A4E', edge, { step: 40, wobble: 0.5 });
  seated(edge, 'steven', 790, 900, 0, false);
  // One hand on the edge, and one arm around Pi.
  small(bar([767, 832], [751, 866], 15), '#5F5E68', edge);
  small(bar([751, 866], [748, 893], 13), '#5F5E68', edge);
  small(circle(747, 900, 7.5), '#E3B08F', edge);
  small(bar([813, 832], [846, 856], 15), '#5F5E68', edge);
  small(bar([846, 856], [872, 866], 13), '#5F5E68', edge);
  for (const x of [775, 805]) small(bar([x, 899], [x + (x < 790 ? -2 : 2), 916], 23), '#3A4760', edge);
  cat(edge, 'pi', 852, 905, 0.82);
  small(circle(881, 868, 7.5), '#E3B08F', edge);

  // ---- The people out front

  const crowd = group(group(stage, 'ground', place), 'crowd');
  const later: Watcher[] = [];
  const row = (count: number, y: number, scale: number, dark: number, wave: number, from: number, to: number) => {
    for (let i = 0; i < count; i++) {
      const at = (from + ((to - from) * (i + 0.5)) / count + between(-0.02, 0.02)) * reach;
      // Nobody stands behind the open spot.
      const x = 800 + (Math.abs(at) < 74 ? (at < 0 ? -80 : 80) : at);
      const person = watcher(crowd, someone(), x, y + between(-6, 6), scale, dark);
      person.spot.dataset.wave = String(wave);
      // Too far back to see the light catch their edges.
      person.spot.querySelectorAll('.edge').forEach((line) => line.remove());
      later.push(person);
    }
  };
  // Drawn from the back, so the closest are in front.
  row(12, 800, 0.56, 0.5, 2, -1, 1);
  row(9, 824, 0.68, 0.42, 1, -0.95, 0.95);
  const near = (x: number, who: Fan) => watcher(crowd, who, x, 858, 0.9, 0.3);
  const [f0, f2, f3, f4, f6] = STAYING.map((i) => FRIENDS[i]);
  // Mom has a cat on each side of her, naturally.
  const front = [near(446, f6), near(536, 'bizzy'), near(626, 'mom'), near(714, 'baby'), near(886, f0), near(970, f4), near(1054, f2), near(1138, f3)];
  if (reach > 520) {
    for (const x of [90, 180, 272, 366, 1226, 1318, 1410, 1500, ...(reach > 860 ? [-180, -90, 0, 1590, 1680, 1770] : [])]) {
      const person = near(x, someone());
      person.spot.dataset.wave = x < 280 || x > 1400 ? '2' : '1';
      later.push(person);
    }
  }
  const everyone = [...front, ...later];
  // Nobody can see shadows back there in the dark, and dancing is easier without them.
  for (const person of later) person.spot.querySelectorAll('.shadow').forEach((line) => line.remove());
  // Somebody kept the umbrella.
  const umbrella = group(group(front[4].turn, '', 'translate(40 -34) rotate(12)'), 'umbrella');
  small(bar([0, 46], [0, -40], 5), '#5B4632', umbrella);
  small('M-54-34C-50-84 50-84 54-34Q45-42 36-34Q27-42 18-34Q9-42 0-34Q-9-42-18-34Q-27-42-36-34Q-45-42-54-34Z', '#C73E3A', umbrella);
  small('M-18-34C-16-60-8-70 0-72C8-70 16-60 18-34Q9-42 0-34Q-9-42-18-34Z', '#D9625C', umbrella);
  // The open spot, right up front. Two of the stage lights reach out over everyone to find it.
  const SPOT = { x: 800, y: 900 };
  const AIMED = [2, 7]; // the pair that stays off their faces
  const reachOut = el('linearGradient', { id: 'reach-out', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  for (const [offset, alpha] of [[0, 0.62], [0.6, 0.34], [1, 0.2]]) el('stop', { offset, 'stop-color': '#FFE3B0', 'stop-opacity': alpha }, reachOut);
  const pool = el('radialGradient', { id: 'pool' }, defs);
  for (const [offset, alpha] of [[0, 0.6], [0.6, 0.28], [1, 0]]) el('stop', { offset, 'stop-color': '#FFE9C2', 'stop-opacity': alpha }, pool);
  const forYou = group(crowd, 'for-you');
  const aim = AIMED.map((which) => {
    // Where that light is once we've zoomed out, and the way from there to the spot.
    const x = 800 + (-140 + which * 216 - STAGE.middle) * whole;
    const y = 648 + (176 - STAGE.floor) * whole;
    const [dx, dy] = [SPOT.x - x, SPOT.y - y];
    const length = Math.hypot(dx, dy);
    const [nx, ny] = [-dy / length, dx / length];
    const edge = (along: number, half: number) => `${(x + dx * along + nx * half).toFixed(1)} ${(y + dy * along + ny * half).toFixed(1)}`;
    el('path', { d: `M${edge(0, 5)}L${edge(1, 60)}L${edge(1, -60)}L${edge(0, -5)}Z`, fill: 'url(#reach-out)' }, forYou);
    return (-Math.atan2(dx, dy) * 180) / Math.PI;
  });
  el('ellipse', { cx: SPOT.x, cy: SPOT.y - 12, rx: 92, ry: 34, fill: 'url(#pool)' }, forYou);

  // ---- Before anything happens

  const HIDE = 640;
  gsap.set(world, { svgOrigin: '0 0' });
  gsap.set(sky, { autoAlpha: 0 });
  gsap.set(moon, { y: -900 });
  gsap.set([cloth, rig, shade, lights, edge, maggie, crowd, scissors, stick, forYou], { autoAlpha: 0 });
  gsap.set(all('.number'), { y: -900, autoAlpha: 0 });
  gsap.set(all('.mountains, .river, .house, .gym'), { y: HIDE, autoAlpha: 0 });
  gsap.set(all('.board'), { x: -1500, autoAlpha: 0 });
  gsap.set([tvDrop, marble, ...blocks.map((block) => block.g)], { y: -above });
  gsap.set(blocks.map((block) => block.number), { opacity: 0 });
  gsap.set(tinyBox, { y: 300, autoAlpha: 0 });
  gsap.set([bike[0], bike[1]], { autoAlpha: 0 });
  gsap.set(bike[1], { x: -1500 });
  gsap.set(all('.window'), { opacity: 0.25 });
  gsap.set(all('.bulbs path'), { opacity: 0.35 });
  gsap.set([pi, mePop, ...[...winners, ...newFriends].map((person) => person.spot)], { svgOrigin: '0 0', scale: 0 });
  gsap.set(mePop, { scale: 1 });
  gsap.set(meSpot, { x: 800 });
  gsap.set(meBack.spot, { autoAlpha: 0 });
  gsap.set([barFront, barBehind], { opacity: 0 });
  holdBar();
  gsap.set(brolly, { autoAlpha: 0 });
  gsap.set(brolly.querySelectorAll('.canopy'), { svgOrigin: '0 0', scaleX: 0.1 });
  gsap.set([ghosts.dick, ghosts.mocha, screenSky], { autoAlpha: 0 });
  gsap.set([...everyone.map((person) => person.front)], { autoAlpha: 0 });
  gsap.set(everyone.map((person) => person.turn), { svgOrigin: '0 0' });
  gsap.set([...all('.arm'), ghosts.dick, ghosts.mocha, him.point, him.flex, him.forearm, him.body, ...blades, ...all('.beam')], { svgOrigin: '0 0', rotation: 0 });
  gsap.set(umbrella, { svgOrigin: '0 40' });
  for (const person of later) gsap.set(person.spot, { x: (person.x < 800 ? -1 : 1) * (reach + 260 - Math.abs(person.x - 800)) });
  gsap.set(front.map((person) => person.spot), { y: 330 });

  // ---- Ways to move

  /** Points us at a spot on the canvas. `base` is where its floor ends up on screen. */
  const look = (focus: number, scale: number, base: number) => ({ x: 800 - focus * scale, y: base - STAGE.floor * scale, scale });
  gsap.set(world, look(800, 1, STAGE.floor));
  const pan = (tl: gsap.core.Timeline, focus: number, at: number, duration = 1.8) =>
    tl.to(world, { ...look(focus, 1, STAGE.floor), duration, ease: 'power2.inOut' }, at);

  const face = (tl: gsap.core.Timeline, forward: boolean, at: number) =>
    tl.set(meFront.spot, { autoAlpha: forward ? 1 : 0 }, at).set(meBack.spot, { autoAlpha: forward ? 0 : 1 }, at);
  const walk = (tl: gsap.core.Timeline, x: number, at: number, duration: number) => {
    const steps = Math.max(1, Math.round(duration / 0.36)) * 2 - 1;
    tl.to(meSpot, { x, y: 0, duration, ease: 'sine.inOut' }, at)
      .to([meFront.body, meBack.body], { y: -7, duration: 0.18, repeat: steps, yoyo: true, ease: 'sine.inOut' }, at);
  };
  const jump = (tl: gsap.core.Timeline, x: number, y: number, at: number, from = 0) => {
    tl.to(meSpot, { x, duration: 0.42, ease: 'none' }, at)
      .to(meSpot, { y: Math.min(y, from) - 34, duration: 0.21, ease: 'power2.out' }, at)
      .to(meSpot, { y, duration: 0.21, ease: 'power2.in' }, at + 0.21);
  };
  /** Gone from here, and there instead. */
  const blink = (tl: gsap.core.Timeline, x: number, away: number, back: number) =>
    tl.to(mePop, { scale: 0, duration: 0.35, ease: 'back.in(1.8)' }, away)
      .set(meSpot, { x, y: 0 }, away + 0.36)
      .to(mePop, { scale: 1, duration: 0.5, ease: 'back.out(1.9)' }, back);
  const popUp = (tl: gsap.core.Timeline, who: Element | Element[], at: number, stagger = 0.2) =>
    tl.to(who, { scale: 1, duration: 0.55, stagger, ease: 'back.out(1.9)' }, at);
  const lift = (tl: gsap.core.Timeline, who: { arms: SVGGElement[] }, turns: [left: number, right: number], at: number, duration = 0.4) =>
    who.arms.forEach((arm, i) => tl.to(arm, { rotation: turns[i], duration, ease: 'back.out(1.6)' }, at));
  const appear = (tl: gsap.core.Timeline, name: string, at: number) =>
    tl.set(all(name), { autoAlpha: 1 }, at).to(all(name), { x: 0, y: 0, duration: 1.1, ease: 'back.out(1.15)' }, at);

  // ---- The party

  const party = gsap.timeline({ paused: true });
  const statueParty = gsap.timeline({ paused: true });
  loops.push(party, statueParty);
  const hopping = { duration: BEAT / 2, repeat: -1, yoyo: true, ease: 'sine.out' };
  const swinging = { duration: BEAT, repeat: -1, yoyo: true, ease: 'sine.inOut' };
  const dance = (body: SVGGElement, arms: SVGGElement[], style: number, at: number, height: number) => {
    party.to(body, { y: -height, ...hopping }, at);
    if (!arms.length) return;
    const [l, r] = arms;
    if (style === 0) {
      party.to(l, { rotation: 152, duration: 0.4 }, at).to(r, { rotation: -152, duration: 0.4 }, at)
        .to(l, { rotation: 122, ...hopping }, at + 0.4).to(r, { rotation: -122, ...hopping }, at + 0.4);
    } else if (style === 1) {
      party.to(l, { rotation: 158, ...swinging }, at).to(r, { rotation: -30, duration: BEAT }, at).to(r, { rotation: -158, ...swinging }, at + BEAT);
    } else if (style === 2) {
      party.to(l, { rotation: 100, duration: 0.4 }, at).to(r, { rotation: -100, duration: 0.4 }, at)
        .to(l, { rotation: 60, ...swinging }, at + 0.4).to(r, { rotation: -140, ...swinging }, at + 0.4);
    } else {
      party.to(r, { rotation: -165, duration: 0.4 }, at).to(r, { rotation: -135, ...hopping }, at + 0.4).to(l, { rotation: 24, ...swinging }, at);
    }
  };
  [...winners, ...newFriends].forEach((person, i) => {
    dance(person.body, person.arms, i % 4, i * 0.11, 10);
    party.to(person.spot, { rotation: 5, svgOrigin: '0 0', ...swinging }, i * 0.11);
  });
  front.forEach((person, i) => dance(person.hop, person.arms, [3, 0, 2, 0, 3, 0, 1, 2][i], 0.2 + (i % 3) * 0.13, person.arms.length ? 9 : 5));
  later.forEach((person, i) => dance(person.hop, person.arms, (i * 3) % 4, 0.1 + (i % 5) * 0.12, 8));
  // Slower than everybody else, and enjoying it.
  const [hisLeft, hisRight] = ghosts.arms;
  party.to(ghosts.dick, { y: -7, ...hopping }, 0.1)
    .fromTo(ghosts.dick, { rotation: 0 }, { rotation: 5, duration: BEAT, ease: 'sine.out' }, 0)
    .to(ghosts.dick, { rotation: -5, duration: BEAT * 2, repeat: -1, yoyo: true, ease: 'sine.inOut' }, BEAT)
    .to(hisLeft, { rotation: 118, duration: 0.7 }, 0).to(hisRight, { rotation: -118, duration: 0.7 }, 0)
    .to(hisLeft, { rotation: 88, ...swinging }, 0.7).to(hisRight, { rotation: -146, ...swinging }, 0.7)
    .to(ghosts.mocha, { y: -14, ...hopping }, BEAT / 2)
    .to(ghosts.mocha, { rotation: 5, duration: BEAT, repeat: -1, yoyo: true, ease: 'sine.inOut' }, 0)
    .to(ghosts.mocha.querySelectorAll('.tail'), { rotation: -16, svgOrigin: '26 -10', ...swinging }, 0);
  party.to(pi, { rotation: 6, svgOrigin: '0 0', ...swinging }, 0)
    .to(maggie, { rotation: -5, svgOrigin: '0 0', ...swinging }, 0.2)
    .to(all('.gear'), { rotation: (i: number) => (i ? -360 : 360), transformOrigin: '50% 50%', duration: BEAT * 8, repeat: -1, ease: 'none' }, 0)
    .to(all('.weight'), { y: -13, duration: BEAT / 2, repeat: -1, yoyo: true, stagger: BEAT / 4, ease: 'sine.out' }, 0)
    // Even the trees.
    .to(all('.mountains .tree'), { rotation: (i: number) => (i % 2 ? 9 : -9), svgOrigin: '0 0', duration: BEAT / 2, repeat: -1, yoyo: true, stagger: BEAT / 6, ease: 'sine.inOut' }, 0)
    .to(all('.speaker'), { scaleY: 1.025, transformOrigin: '50% 100%', ...hopping }, 0)
    .to(all('.wave'), { x: (i: number) => (i % 2 ? 24 : -24), ...swinging }, 0)
    .to(all('.window'), { opacity: 1, ...hopping }, 0)
    .to(all('.bulbs path'), { opacity: 1, duration: BEAT / 2, repeat: -1, yoyo: true, stagger: BEAT / 4 }, 0)
    .to(all('.tv-picture'), { opacity: 0, duration: 0.01, repeat: -1, yoyo: true, repeatDelay: BEAT * 2 }, BEAT * 2);
  beams.forEach((beam, i) => {
    party.fromTo(beam, { rotation: i % 2 ? -25 : 21 }, { rotation: i % 2 ? 21 : -25, duration: BEAT * (3 + (i % 3)), repeat: -1, yoyo: true, ease: 'sine.inOut', immediateRender: false }, 0)
      .fromTo(beam, { opacity: 1 }, { opacity: 0.45, duration: BEAT / 2, repeat: -1, yoyo: true, ease: 'sine.in', immediateRender: false }, i % 2 ? BEAT / 2 : 0);
  });
  // The statue tries one arm. Then it can't help itself.
  statueParty.to(him.point, { rotation: -34, duration: BEAT / 2, repeat: 3, yoyo: true, ease: 'sine.inOut' }, 0)
    .to(him.forearm, { rotation: 62, duration: BEAT / 2, repeat: 3, yoyo: true, ease: 'sine.inOut' }, BEAT * 2)
    .to(him.point, { rotation: -46, ...hopping }, BEAT * 4)
    .to(him.forearm, { rotation: 66, ...hopping }, BEAT * 4)
    .to(him.flex, { rotation: -34, ...swinging }, BEAT * 4)
    .to(him.body, { rotation: 6, ...swinging }, BEAT * 4)
    .to(him.body, { y: -13, ...hopping }, BEAT * 4);

  const mine = gsap.timeline({ paused: true });
  loops.push(mine);
  mine.to(meFront.arms[0], { rotation: 150, duration: 0.4 }, 0).to(meFront.arms[1], { rotation: -150, duration: 0.4 }, 0)
    .to(meFront.arms[0], { rotation: 116, ...hopping }, 0.4).to(meFront.arms[1], { rotation: -116, ...hopping }, 0.4)
    .to(meFront.body, { y: -12, ...hopping }, 0).to(meFront.spot, { rotation: 6, svgOrigin: '0 0', ...swinging }, 0);

  const music = [party, statueParty, mine];
  /** Everyone slows down and stands easy, and the statue goes back to being a statue. */
  const settle = (tl: gsap.core.Timeline, at: number, slowing: number, easing: number) => {
    const people = [...winners, ...newFriends, meFront];
    for (const part of music) tl.to(part, { timeScale: 0, duration: slowing, ease: 'sine.out' }, at);
    const rest = at + slowing + 0.05;
    tl.call(() => { for (const part of music) part.pause(); }, undefined, rest)
      .to([...all('.arm'), ...people.map((person) => person.spot), pi, maggie, ...all('.mountains .tree')], { rotation: 0, duration: easing, ease: 'sine.inOut' }, rest + 0.05)
      .to([...people.map((person) => person.body), ...everyone.map((person) => person.hop), him.point, him.flex, him.forearm, him.body, ghosts.dick, ghosts.mocha], { y: 0, rotation: 0, duration: easing, ease: 'sine.inOut' }, rest + 0.05)
      .to(all('.tv-picture, .window'), { opacity: 1, duration: 0.6 }, rest + 0.05);
  };
  /** From the top. The start of each dance is standing still, so nothing jumps. */
  const strikeUp = (tl: gsap.core.Timeline, at: number, withMe: boolean) => {
    if (still) return;
    tl.call(() => { for (const part of withMe ? music : [party]) part.timeScale(1).restart(); }, undefined, at);
  };

  const fireworks = createFireworks(stage);
  /** The year, as places for sparks to go. */
  const year = () => {
    const size = tall ? (half * 1.7) / 740 : 1.3;
    const spots: Array<[number, number]> = [];
    let left = 800 - 370 * size;
    for (const digit of '2027') {
      for (const [x, y] of outline(DIGITS[digit].d, 5.2)) {
        // A little loose, so it glows instead of drawing a line.
        const loose = () => (Math.random() - 0.5) * 9 * size;
        spots.push([left + x * size + loose(), (tall ? 440 : 400) + y * size + loose()]);
      }
      left += (DIGITS[digit].w + 13) * size;
    }
    return spots;
  };
  let night = false;
  let ending = false;
  /** Now and then, one goes by. */
  const streak = el('linearGradient', { id: 'streak', x1: 1, y1: 0, x2: 0, y2: 0 }, defs);
  for (const [offset, alpha] of [[0, 1], [0.12, 0.7], [1, 0]]) el('stop', { offset, 'stop-color': '#FFF6DC', 'stop-opacity': alpha }, streak);
  const passBy = (again: boolean) => {
    if (night) {
      // Up in the real sky during the show, and on the big screen at the end.
      const path = ending
        ? group(screenSky, '', `translate(${822 + (between(-0.95, 0.35) * reach) / 1.15} ${between(tall ? 200 : 268, 440)}) rotate(${between(17, 27)})`)
        : group(sky, '', `translate(${800 + between(-0.95, 0.35) * half} ${between(20, tall ? 330 : 120)}) rotate(${between(17, 27)})`);
      const shot = group(path, 'shooting-star');
      el('path', { d: 'M0-1.7L-190 0L0 1.7Q3 0 0-1.7Z', fill: 'url(#streak)' }, shot);
      el('path', { d: circle(-1, 0, 2.5), fill: '#FFFDF2' }, shot);
      const far = between(420, 640);
      loops.push(gsap.timeline({ onComplete: () => path.remove() })
        .fromTo(shot, { x: 0, opacity: 0 }, { x: far, duration: far / 520, ease: 'sine.in' }, 0)
        .to(shot, { opacity: 0.95, duration: 0.25 }, 0)
        .to(shot, { opacity: 0, duration: 0.4 }, far / 520 - 0.4));
      // Sometimes it has company.
      if (again && random() < 0.28) loops.push(gsap.delayedCall(between(0.25, 0.9), passBy, [false]));
    }
    if (again) loops.push(gsap.delayedCall(night ? between(8, 18) : 2.5, passBy, [true]));
  };
  const arriveInCrowd = (tl: gsap.core.Timeline, wave: number, at: number) => {
    later.filter((person) => person.spot.dataset.wave === String(wave)).forEach((person, i) => {
      const start = at + ((i * 5) % 9) * 0.34;
      tl.to(person.spot, { x: 0, duration: 2.6, ease: 'sine.out' }, start)
        .to(person.spot, { y: -7, duration: 0.2, repeat: 11, yoyo: true, ease: 'sine.inOut' }, start);
    });
  };

  const acts: Act[] = [
    [/getting settled/i, (tl) => {
      blocks.forEach(({ g }, i) => tl.to(g, { y: 0, duration: 0.8, ease: 'bounce.out' }, 0.3 + i * 0.5));
      walk(tl, 640, 0.1, 0.9);
      jump(tl, 712, -88, 2.5);
      jump(tl, 800, -116, 3.1, -88);
      jump(tl, 888, -148, 3.7, -116);
      lift(tl, meFront, [150, -150], 4.2);
      lift(tl, meFront, [0, 0], 5.4);
    }],
    [/processes at work/i, (tl) => {
      jump(tl, 960, 0, 0, -148);
      pan(tl, 560, 0.3);
      appear(tl, '.board', 0.7);
      blink(tl, 655, 0.6, 1.5);
      const marker = { drawn: 0, sorted: 0 };
      const draw = () => words.show(marker.drawn, marker.sorted);
      tl.to(marker, { drawn: 1, duration: 2, ease: 'sine.inOut', onUpdate: draw }, 1.8)
        .to(marker, { sorted: 1, duration: 2.6, ease: 'none', onUpdate: draw }, 4.1)
        .to(all('.gear'), { rotation: (i: number) => (i ? -170 : 120), transformOrigin: '50% 50%', duration: 2.6, ease: 'power2.inOut' }, 4.2);
      lift(tl, meFront, [96, 0], 1.7);
      lift(tl, meFront, [0, 0], 4);
      lift(tl, meFront, [150, -150], 6.6);
      lift(tl, meFront, [0, 0], 7.8);
    }],
    [/those around me/i, (tl) => {
      const [third, second, first] = blocks;
      pan(tl, 800, 0);
      blink(tl, 610, 0, 1.1);
      // The steps become somewhere for other people to stand.
      for (const [block, x, at] of [[third, 176, 0.7], [first, -88, 0.9], [second, -88, 1.1]] as const) {
        tl.to(block.g, { x, duration: 0.8, ease: 'power2.inOut' }, at)
          .to(block.g, { y: -60, duration: 0.4, repeat: 1, yoyo: true, ease: 'sine.out' }, at);
        recolor(tl, [block.face], block.metal, 2, 0.6);
        tl.to(block.number, { opacity: 0.8, duration: 0.5 }, 2.1);
      }
      popUp(tl, [winners[2].spot, winners[1].spot, winners[0].spot], 2.5, 0.4);
      winners.forEach((winner, i) => {
        lift(tl, winner, [150, -150], 4 + i * 0.15);
        lift(tl, winner, [0, 0], 5.6 + i * 0.1);
      });
      lift(tl, meFront, [0, -150], 4.1);
      lift(tl, meFront, [0, 0], 5.6);
    }],
    [/Fire Stick/i, (tl) => {
      pan(tl, 1040, 0);
      blink(tl, 1196, 0, 1);
      tl.to(tvDrop, { y: 0, duration: 1.5, ease: 'back.out(1.1)' }, 0.8)
        .set(tinyBox, { autoAlpha: 1 }, 1.6)
        .to(tinyBox, { y: 0, duration: 0.8, ease: 'back.out(1.3)' }, 1.6)
        .set(stick, { x: 460, autoAlpha: 1 }, 2.4)
        .to(stick, { x: 0, duration: 0.8, ease: 'power3.in' }, 2.4)
        .fromTo(all('.tv-picture'), { opacity: 0 }, { opacity: 1, duration: 0.25, immediateRender: false }, 3.3);
      lift(tl, meFront, [0, -110], 2.2);
      lift(tl, meFront, [0, 0], 3.8);
    }],
    [/paid options/i, (tl) => {
      // Timed to land with the line after the beat.
      tl.to(tag, { rotation: 14, svgOrigin: '0 0', duration: 0.5, repeat: 3, yoyo: true, ease: 'sine.inOut' }, 0.6)
        .set(scissors, { x: -420, autoAlpha: 1 }, 2.2)
        .to(scissors, { x: -46, duration: 1, ease: 'power2.out' }, 2.2)
        .to(blades, { rotation: (i: number) => (i ? -17 : 17), duration: 0.3 }, 2.8)
        .to(blades, { rotation: 0, duration: 0.09, ease: 'power4.in' }, 3.9)
        .set(tagLine, { opacity: 0 }, 3.98)
        .to(tag, { y: 760, rotation: 130, duration: 1.1, ease: 'power2.in' }, 4)
        .set(tag, { autoAlpha: 0 }, 5.2)
        .to(scissors, { x: -900, duration: 1, ease: 'power2.in' }, 4.6)
        .set(scissors, { autoAlpha: 0 }, 5.7);
      lift(tl, meFront, [150, -150], 4.2);
      lift(tl, meFront, [0, 0], 5.6);
    }],
    [/comfort zone/i, (tl) => {
      // Up on the corner of my own TV, where it's nice and safe.
      const ledge = -354;
      pan(tl, 1180, 0);
      tl.to(mePop, { scale: 0, duration: 0.35, ease: 'back.in(1.8)' }, 0)
        .set(meSpot, { x: 1200, y: ledge }, 0.36)
        .to(mePop, { scale: 1, duration: 0.5, ease: 'back.out(1.9)' }, 1.2);
      lift(tl, meFront, [70, -70], 1.9, 0.3);
      tl.to(meFront.body, { rotation: 4, svgOrigin: '0 0', duration: 0.24, repeat: 5, yoyo: true, ease: 'sine.inOut' }, 1.9);
      // Umbrella up. Deep breath. Go.
      lift(tl, meFront, [30, -150], 3.3, 0.35);
      tl.set(brolly, { autoAlpha: 1 }, 3.5)
        .to(brolly.querySelectorAll('.canopy'), { scaleX: 1, duration: 0.4, ease: 'back.out(2.2)' }, 3.5)
        .to(meSpot, { x: 1232, y: ledge - 46, duration: 0.45, ease: 'power2.out' }, 4.1)
        .to(tvPiece, { rotation: -2.2, svgOrigin: '0 -300', duration: 0.35, repeat: 3, yoyo: true, ease: 'sine.inOut' }, 4.1)
        .to(meSpot, { y: 0, duration: 3.2, ease: 'sine.in' }, 4.55)
        .to(meSpot, { x: 1330, duration: 1.1, ease: 'sine.inOut' }, 4.55)
        .to(meSpot, { x: 1262, duration: 1.1, ease: 'sine.inOut' }, 5.65)
        .to(meSpot, { x: 1296, duration: 1, ease: 'sine.inOut' }, 6.75)
        .to(mePop, { rotation: 7, duration: 0.55, ease: 'sine.inOut' }, 4.55)
        .to(mePop, { rotation: -7, duration: 1.1, ease: 'sine.inOut' }, 5.1)
        .to(mePop, { rotation: 5, duration: 1.1, ease: 'sine.inOut' }, 6.2)
        .to(mePop, { rotation: 0, duration: 0.45, ease: 'sine.inOut' }, 7.3)
        .to(brolly.querySelectorAll('.canopy'), { scaleX: 0.1, duration: 0.3, ease: 'power2.in' }, 8.1)
        .set(brolly, { autoAlpha: 0 }, 8.4);
      lift(tl, meFront, [0, 0], 8.4);
    }],
    [/like-minded/i, (tl) => {
      popUp(tl, newFriends.map((person) => person.spot), 0.5, 0.6);
      newFriends.forEach((person, i) => {
        lift(tl, person, [0, -140], 1.4 + i * 0.6);
        tl.to(person.arms[1], { rotation: -112, duration: 0.2, repeat: 5, yoyo: true, ease: 'sine.inOut' }, 1.8 + i * 0.6);
        lift(tl, person, [0, 0], 3.2 + i * 0.6);
      });
      lift(tl, meFront, [140, 0], 1.6);
      tl.to(meFront.arms[0], { rotation: 112, duration: 0.2, repeat: 5, yoyo: true, ease: 'sine.inOut' }, 2);
      lift(tl, meFront, [0, 0], 3.5);
    }],
    [/sense of community/i, (tl) => {
      pan(tl, 1470, 0);
      appear(tl, '.house', 0.6);
      blink(tl, 1480, 0.2, 1.4);
      tl.to(all('.window'), { opacity: 1, duration: 0.4, stagger: 0.3 }, 2)
        .to(all('.bulbs path'), { opacity: 1, duration: 0.3, stagger: 0.16 }, 2.4);
      popUp(tl, pi, 2.3);
    }],
    [/new places/i, (tl) => {
      // All the way across, past everything so far.
      pan(tl, 110, 0, 3);
      blink(tl, 150, 0, 2.6);
      appear(tl, '.mountains', 1.7);
      appear(tl, '.river', 2.3);
      if (!still) loops.push(gsap.to(all('.wave'), { x: (i: number) => (i % 2 ? 14 : -14), duration: 1.6, repeat: -1, yoyo: true, ease: 'sine.inOut' }));
      lift(tl, meFront, [130, -130], 3.6);
      lift(tl, meFront, [0, 0], 5);
    }],
    [/miles on the motorcycle/i, (tl) => {
      pan(tl, 220, 0);
      tl.to(mePop, { scale: 0, duration: 0.35, ease: 'back.in(1.8)' }, 0)
        .set(bike[1], { autoAlpha: 1 }, 0.5)
        .to(bike[1], { x: 0, duration: 2.2, ease: 'power3.out' }, 0.5)
        .to(bike[1].querySelectorAll('.wheel'), { rotation: 1080, transformOrigin: '50% 50%', duration: 2.2, ease: 'power3.out' }, 0.5);
    }],
    [/personal fitness/i, (tl) => {
      tl.set(bike[1], { autoAlpha: 0 }, 0.05).set(bike[0], { autoAlpha: 1 }, 0.05)
        .set(meSpot, { x: 1790, y: 0 }, 0.3);
      pan(tl, 1700, 0.2, 2.6);
      appear(tl, '.gym', 1.5);
      const move = { onUpdate: holdBar };
      tl.set(press, { y: -8, ...{ held: 0 } }, 0)
        .set([barFront, barBehind], { opacity: 1 }, 1.6)
        .to(mePop, { scale: 1, duration: 0.5, ease: 'back.out(1.9)' }, 2.3);
      // Down for it, then up. Heavier than it looked.
      tl.to(press, { held: 1, duration: 0.01, ...move }, 3)
        .to(press, { y: -62, duration: 0.8, ease: 'power1.out', ...move }, 3.05)
        .to(press, { y: -54, duration: 0.35, ease: 'sine.inOut', ...move }, 3.9)
        .to(press, { y: -143, duration: 0.8, ease: 'power2.out', ...move }, 4.35)
        .to(press, { tilt: 5, duration: 0.17, ...move }, 4.9)
        .to(press, { tilt: -5, duration: 0.17, repeat: 5, yoyo: true, ease: 'sine.inOut', ...move }, 5.07)
        .to(press, { tilt: 0, duration: 0.3, ...move }, 6.15);
    }],
    [/look like I work out/i, (tl) => {
      tl.set(press, { held: 0 }, 0)
        .to(press, { y: -8, duration: 0.35, ease: 'power2.in', onUpdate: holdBar }, 0)
        .to([barFront, barBehind], { opacity: 0, duration: 0.3 }, 0.4)
        .to(meFront.arms, { rotation: 0, scale: 1, duration: 0.3 }, 0);
      pan(tl, 1360, 0.4);
      blink(tl, 1435, 0.4, 1.5);
      tl.to(marble, { y: -60, duration: 2, ease: 'power2.out' }, 0.8)
        .to(marble, { y: 0, duration: 0.2, ease: 'power3.in' }, 3)
        // Everything jumps when it lands.
        .to(all('.house .hopper, .gym .hopper'), { y: -10, duration: 0.12, repeat: 1, yoyo: true, ease: 'power2.out' }, 3.2)
        .to([meSpot, ...newFriends.map((person) => person.spot)], { y: -20, duration: 0.15, repeat: 1, yoyo: true, ease: 'power2.out' }, 3.2)
        .to(statueStrings, { y: -3200, duration: 1.2, ease: 'power2.in' }, 3.6);
      lift(tl, meFront, [150, -96], 4.3);
      tl.to(meFront.body, { rotation: -5, svgOrigin: '0 0', duration: 0.3 }, 4.3);
    }],
    [/define my success/i, (tl) => {
      lift(tl, meFront, [0, 0], 0);
      tl.to(meFront.body, { rotation: 0, duration: 0.3 }, 0);
      blink(tl, 616, 0.2, 1.6);
      face(tl, false, 0.6);
      tl.to(world, { ...look(STAGE.middle, 0.8, 770), duration: 3.4, ease: 'sine.inOut' }, 0.3)
        // And there they are.
        .to([ghosts.dick, ghosts.mocha], { autoAlpha: 0.84, duration: 3, ease: 'sine.inOut' }, 2.8);
    }],
    [/not only do\b/i, (tl) => {
      night = true;
      const on = 3.5;
      tl.set([cloth, rig], { autoAlpha: 1 }, 0)
        .set(tvString, { attr: { d: 'M0 0V-300' } }, 1.2)
        .set(sky, { autoAlpha: 1 }, 1.6)
        .to(horizon, { autoAlpha: 0, duration: 1.4, ease: 'sine.inOut' }, 0.9)
        .to(world, { ...look(STAGE.middle, whole, 648), duration: 3.4, ease: 'sine.inOut' }, 0.7)
        .set(crowd, { autoAlpha: 1 }, 1.4)
        .to(front.map((person) => person.spot), { y: 0, duration: 1.5, stagger: 0.07, ease: 'back.out(1.1)' }, 1.6)
        .fromTo(all('.tiny, .star-dot'), { opacity: 0 }, { opacity: 0.85, duration: 0.8, stagger: 0.03 }, 1.8)
        .to(moon, { y: 0, duration: 2, ease: 'power3.out' }, 2)
        // The house lights go down...
        .set(shade, { autoAlpha: 1 }, on - 1.3)
        .fromTo(shade, { opacity: 0 }, { opacity: 0.6, duration: 1, ease: 'sine.inOut', immediateRender: false }, on - 1.3)
        // ...and the stage lights come on.
        .set(lights, { autoAlpha: 1 }, on - 0.1)
        .to(shade, { opacity: 0.22, duration: 0.25 }, on)
        .fromTo(beams, { opacity: 0 }, { opacity: 1, duration: 0.12, stagger: 0.05 }, on)
        .set(all('.number'), { autoAlpha: 1 }, on)
        .to(all('.number'), { y: 0, duration: 1.2, stagger: 0.12, ease: 'back.out(1.2)' }, on + 0.1)
        .to(maggie, { autoAlpha: 1, duration: 0.3 }, on + 0.6)
        .to(bike[0].querySelectorAll('.headlight'), { opacity: 0.4, duration: 0.2 }, on + 0.3)
        .to(marks, { opacity: 0.5, duration: 1 }, on);
      recolor(tl, [cloth], '#3A2D6B', on - 1.3, 1);
      recolor(tl, all('.boards'), '#665890', on - 1.3, 1);
      recolor(tl, [cloth], '#4B3A86', on, 0.3);
      recolor(tl, all('.boards'), '#8C7BB5', on, 0.3);
      if (still) for (const person of [...winners, ...front]) lift(tl, person, [140, -140], on);
      else {
        strikeUp(tl, on + 0.2, false);
        // Last one to start.
        tl.call(() => { statueParty.timeScale(1).play(); }, undefined, on + 4.2);
      }
      arriveInCrowd(tl, 1, on + 3);
    }],
    [/not only there/i, (tl) => {
      face(tl, true, 0.6);
      tl.to(meSpot, { y: -30, duration: 0.2, repeat: 1, yoyo: true, ease: 'power2.out' }, 0.5);
      if (still) return void lift(tl, meFront, [150, -150], 0.8);
      tl.call(() => { mine.timeScale(1).play(); }, undefined, 1);
    }],
    [/slow down/i, (tl) => {
      settle(tl, 0, 2.4, 1.5);
      tl.to(beams, { opacity: 0, duration: 3.4, stagger: 0.12, ease: 'sine.inOut' }, 0.4)
        .to(shade, { opacity: 0.56, duration: 4, ease: 'sine.inOut' }, 0.6)
        .to(bike[0].querySelectorAll('.headlight'), { opacity: 0, duration: 2 }, 1)
        // We look up.
        .to(world, { ...look(STAGE.middle, whole, 836), duration: 4.6, ease: 'sine.inOut' }, 2.6)
        .to(crowd, { y: 96, duration: 4.6, ease: 'sine.inOut' }, 2.6);
      recolor(tl, [cloth], '#40377C', 1, 3);
      recolor(tl, all('.boards'), '#4A4470', 1, 3);
      face(tl, false, 3.4);
    }],
    [/^$/, (tl, finished) => {
      tl.to(moon, { opacity: 0.55, duration: 4, ease: 'sine.inOut' }, 0)
        .to(all('.tiny'), { opacity: 0.5, duration: 3 }, 0);
      if (!finished && !still) {
        const shows: Array<[at: number, side: number, y: number, size: number]> = [[0.2, -0.5, 250, 300], [1.7, 0.46, 200, 340], [3.1, -0.12, 170, 390], [4.2, -0.66, 200, 280], [4.7, 0.68, 240, 300], [5.9, 0.08, 220, 460]];
        for (const [at, side, y, size] of shows) tl.call(() => fireworks.launch(800 + side * half, tall ? y + 120 : y, size * (tall ? 0.62 : 1)), undefined, at);
        // And one more.
        tl.call(() => fireworks.spell(800, tall ? 380 : 270, year()), undefined, 7.2);
      }
    }],
    [/proactive kindness/i, (tl) => {
      tl.to(world, { ...look(STAGE.middle, whole, 648), duration: 3, ease: 'sine.inOut' }, 0)
        .to(crowd, { y: 0, duration: 3, ease: 'sine.inOut' }, 0)
        .to(moon, { opacity: 1, duration: 2 }, 0.4)
        // Lights back on, and everybody's off again.
        .to(shade, { opacity: 0.22, duration: 0.3 }, 2.2)
        .to(beams, { opacity: 1, duration: 0.15, stagger: 0.05 }, 2.2)
        .to(bike[0].querySelectorAll('.headlight'), { opacity: 0.4, duration: 0.3 }, 2.4);
      recolor(tl, [cloth], '#4B3A86', 2.2, 0.4);
      recolor(tl, all('.boards'), '#8C7BB5', 2.2, 0.4);
      face(tl, true, 1.6);
      strikeUp(tl, 2.4, true);
      // "Strangers as well": there's room, come on in.
      arriveInCrowd(tl, 2, 4.4);
    }],
    [/thankful for you/i, (tl, finished) => {
      settle(tl, 0, 0.7, 0.7);
      // The stage lights swing into place and go white. Two of them turn to face you.
      tl.to(beams, {
        rotation: (i: number) => (AIMED.includes(i) ? aim[AIMED.indexOf(i)] : (4.5 - i) * 3.2), opacity: 1, duration: 1.9, ease: 'sine.inOut',
      }, 0.8)
        .to(all('.beam .tint'), { opacity: 0, duration: 1.4, ease: 'sine.inOut' }, 0.9)
        .to(all('.beam .white'), { opacity: 0.72, duration: 1.4, ease: 'sine.inOut' }, 0.9)
        .to(bike[0].querySelectorAll('.headlight'), { opacity: 0, duration: 1.4 }, 0.7)
        .to(shade, { opacity: 0.22, duration: 2 }, 0.4);
      // Everyone turns around.
      everyone.forEach((person, i) => {
        const at = 1.4 + ((i * 7) % 13) * 0.11;
        tl.to(person.turn, { scaleX: 0, duration: 0.24, ease: 'sine.in' }, at)
          .set(person.back, { autoAlpha: 0 }, at + 0.24)
          .set(person.front, { autoAlpha: 1 }, at + 0.24)
          .to(person.turn, { scaleX: 1, duration: 0.3, ease: 'back.out(1.6)' }, at + 0.25);
      });
      // Except for one spot, right up front. That one's yours.
      tl.to(forYou, { autoAlpha: 1, duration: 1.4, ease: 'sine.inOut' }, 2.9)
        .to(AIMED.map((which) => beams[which]), { opacity: 0, duration: 1.4, ease: 'sine.inOut' }, 2.9);
      // Just me, waving.
      lift(tl, meFront, [0, -150], 3, 0.9);
      if (!still) loops.push(gsap.fromTo(meFront.arms[1], { rotation: -150 }, { rotation: -122, duration: 1.15, delay: finished ? 0 : 4, repeat: -1, yoyo: true, ease: 'sine.inOut', immediateRender: false }));
    }],
    [/thanks for being here/i, (tl) => {
      ending = true;
      tl.to(beams, { opacity: 0, duration: 1.4, stagger: 0.08 }, 0)
        .to(forYou, { autoAlpha: 0, duration: 1.2 }, 0)
        .to(shade, { opacity: 0.68, duration: 2 }, 0.3)
        .to(rig, { opacity: 0.3, duration: 2 }, 0.6)
        .to(everyone.map((person) => person.spot), { y: 420, duration: 1.6, stagger: 0.025, ease: 'sine.in' }, 0.2)
        .to(mePop, { scale: 0, duration: 0.35, ease: 'back.in(1.8)' }, 1)
        .to(pi, { scale: 0, duration: 0.35, ease: 'back.in(1.8)' }, 1)
        .set(crowd, { autoAlpha: 0 }, 2.6)
        // Too dark to see it sparkle now.
        .set(numbers.querySelectorAll('.shine'), { visibility: 'hidden' }, 0)
        .to(world, { ...look(822, 1.15, 604), duration: 3.2, ease: 'sine.inOut' }, 1)
        .set(edge, { autoAlpha: 1 }, 1.8)
        .from(edge, { y: 260, duration: 1.4, ease: 'back.out(1)' }, 1.8)
        .to(all('.tiny'), { opacity: 0.9, duration: 2 }, 1);
      // The screen goes to a night sky, and stays on.
      recolor(tl, [cloth], '#121A33', 0.6, 2.4);
      recolor(tl, all('.boards'), '#2C2A48', 0.4, 2);
      tl.to(screenSky, { autoAlpha: 1, duration: 2.6, ease: 'sine.inOut' }, 2)
        .to([ghosts.dick, ghosts.mocha], { opacity: 0.6, duration: 2.4, ease: 'sine.inOut' }, 0.6)
        .to([numbers], { opacity: 0.5, duration: 2 }, 0.4);
      if (!still) loops.push(gsap.to(farStars, { opacity: 0.25, duration: 2.3, repeat: -1, yoyo: true, stagger: { each: 0.31, from: 'random' }, ease: 'sine.inOut' }));
      // The last things to come down: real signs, that go real places.
      const signs = document.querySelectorAll('.closing .hung');
      tl.fromTo(signs, { y: () => -window.innerHeight }, { y: 0, duration: 1.5, stagger: 0.13, ease: 'back.out(.9)' }, 2);
    }],
  ];

  const scene = direct(stage, {
    loops,
    acts,
    idle: () => {
      for (const i of [1, 2, 3]) loops.push(gsap.to(all(`.shine-${i}`), { opacity: 1, duration: 0.55 + i * 0.17, repeat: -1, yoyo: true, ease: 'sine.inOut', delay: i * 0.3 }));
      passBy(true);
      // Eyes that big need a blink. Every other time, she does it twice.
      const lids = { scaleY: 0.07, transformOrigin: '50% 50%', duration: 0.11, repeat: 1, yoyo: true, ease: 'sine.inOut' };
      const eyes = ghosts.mocha.querySelectorAll('.eyes');
      loops.push(gsap.timeline({ repeat: -1, repeatDelay: 2.6 }).to(eyes, lids, 2.4).to(eyes, lids, 6).to(eyes, lids, 6.34));
      loops.push(gsap.to(all('.my-cat .tail, .edge .tail'), { rotation: -8, svgOrigin: '26 -10', duration: 1.6, repeat: -1, yoyo: true, ease: 'sine.inOut' }));
      loops.push(gsap.to(all('.tiny > path'), { opacity: 0.55, duration: 1.7, repeat: -1, yoyo: true, stagger: { each: 0.21 }, ease: 'sine.inOut' }));
    },
    arrive: () => {
      gsap.set(meFront.spot, { autoAlpha: 0 });
      gsap.set(meBack.spot, { autoAlpha: 1 });
      const tl = gsap.timeline({ delay: 2.3 });
      tl.from(horizon, { y: 300, duration: 1.4, ease: 'power3.out' }, 0)
        .from(all('.boards, .marks'), { y: 300, duration: 1.4, ease: 'power3.out' }, 0)
        // Out of the elevator, a look around, and then hello.
        .from(mePop, { opacity: 0, duration: 0.6 }, 0.3);
      face(tl, true, 2.4);
      tl.to(meSpot, { y: -14, duration: 0.16, repeat: 1, yoyo: true, ease: 'power2.out' }, 2.4);
      return tl;
    },
    exit: () => {
      if (night) return gsap.timeline().to(stage, { opacity: 0, duration: 1.2 });
      return gsap.timeline().to(world, { y: '+=900', duration: 1.2, ease: 'power2.in' });
    },
  });
  return {
    ...scene,
    leave(done) {
      fireworks.stop();
      scene.leave(done);
    },
    destroy() {
      fireworks.stop();
      scene.destroy();
    },
  };
};
