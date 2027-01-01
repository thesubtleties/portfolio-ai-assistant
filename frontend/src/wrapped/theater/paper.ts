import { gsap } from 'gsap';
import { outline } from './outline';

// Tools for making things out of cut paper and glitter.

const NS = 'http://www.w3.org/2000/svg';

export function el(
  name: string,
  attributes: Record<string, string | number> = {},
  parent?: Element
): SVGElement {
  const element = document.createElementNS(NS, name);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, String(value));
  parent?.append(element);
  return element;
}

export const group = (parent: Element, className = '', transform = ''): SVGGElement =>
  el('g', { class: className, ...(transform && { transform }) }, parent) as SVGGElement;

// The same "random" every time, so a scene looks the same when you come back.
let seed = 1;
export const reseed = (value: number) => (seed = value);
export const random = (): number => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const between = (from: number, to: number): number => from + random() * (to - from);
export const mix = (a: string, b: string, amount: number): string =>
  gsap.utils.interpolate(a, b, amount);

export const circle = (x: number, y: number, r: number): string =>
  `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;

export const star = (r: number, inner = 0.42, points = 5): string =>
  Array.from({ length: points * 2 }, (_, i) => {
    const angle = -Math.PI / 2 + (i * Math.PI) / points;
    const length = i % 2 ? r * inner : r;
    return `${i ? 'L' : 'M'}${(Math.cos(angle) * length).toFixed(1)} ${(Math.sin(angle) * length).toFixed(1)}`;
  }).join('') + 'Z';

const cuts = new Map<string, { shape: string; seed: number }>();

/** Re-cuts a smooth outline by hand: many short, slightly uneven edges. */
export function cut(d: string, step = 10, wobble = 0.9): string {
  // Remember every cut and where it left off, so nothing is cut twice.
  const key = `${seed}|${step}|${wobble}|${d}`;
  const known = cuts.get(key);
  if (known) {
    seed = known.seed;
    return known.shape;
  }
  const shape = d
    .split(/(?=M)/)
    .filter((part) => part.trim())
    .map((part) => {
      const { length, at } = outline(part);
      const count = Math.max(8, Math.round(length / step));
      let out = '';
      let dx = 0;
      let dy = 0;
      for (let i = 0; i < count; i++) {
        const [x, y] = at((length * i) / count);
        dx = dx * 0.6 + between(-wobble, wobble);
        dy = dy * 0.6 + between(-wobble, wobble);
        out += `${i ? 'L' : 'M'}${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)}`;
      }
      return `${out}Z`;
    })
    .join('');
  cuts.set(key, { shape, seed });
  return shape;
}

/** A soft shadow made of plain strokes. Real blurs are slow in Safari. */
export function shadow(d: string, parent: Element, size = 1, color = '#4a3a22'): void {
  // Small pieces look the same with two, and there are thousands of them to draw.
  const layers = size <= 0.5 ? [[21, 0.075], [8, 0.1]] : [[26, 0.05], [17, 0.05], [10, 0.05], [4, 0.05]];
  for (const [width, opacity] of layers) {
    el('path', {
      class: 'shadow', d, fill: 'none', stroke: color, 'stroke-width': width * size,
      'stroke-opacity': opacity, 'stroke-linejoin': 'round', transform: `translate(0 ${3 * size})`,
    }, parent);
  }
}

interface PieceOptions {
  step?: number;
  wobble?: number;
  shadowSize?: number;
  shadowColor?: string;
  /** The light along the top edge. */
  edge?: string;
}

export function paper(d: string, fill: string, parent: Element, options: PieceOptions = {}): void {
  const shape = cut(d, options.step ?? 12, options.wobble ?? 1);
  shadow(shape, parent, options.shadowSize, options.shadowColor);
  el('path', { d: shape, fill: options.edge ?? '#fff', transform: 'translate(0 -1.4)', class: 'edge' }, parent);
  el('path', { d: shape, fill, class: 'fill' }, parent);
}

export type Glitter = 'gold' | 'silver' | 'pink' | 'teal' | 'violet';
const FLECKS: Record<Glitter, string[]> = {
  gold: ['#8F6420', '#B98A2F', '#D3A544', '#EAC869', '#FFF0B8'],
  silver: ['#838587', '#A6A7A8', '#C4C5C5', '#E0E0DF', '#FFFFFF'],
  pink: ['#B02E6B', '#DB4C8E', '#F06FA8', '#FF9CC6', '#FFE6F1'],
  teal: ['#13808A', '#22A9B3', '#4CCBD0', '#8BE7E6', '#E8FFFD'],
  violet: ['#5B3DB0', '#7C5BD8', '#9E80F0', '#C4AEFF', '#F3EDFF'],
};
const TILE = 320;
const SHINES = [1, 2, 3];
const tiles: Partial<Record<Glitter, string[]>> = {};
const tile = (kind: Glitter, i: number): string => ((tiles[kind] ??= [])[i] ??= paintTile(FLECKS[kind], i > 0));

/** Paints a square of glitter that repeats without a seam. */
function paintTile(colors: string[], sparkleOnly: boolean): string {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = TILE * 2;
  const pen = canvas.getContext('2d')!;
  pen.scale(2, 2);
  if (!sparkleOnly) {
    pen.fillStyle = colors[1];
    pen.fillRect(0, 0, TILE, TILE);
  }
  const fleck = (color: string, size: number, alpha: number) => {
    const x = Math.random() * TILE;
    const y = Math.random() * TILE;
    pen.globalAlpha = alpha;
    pen.fillStyle = color;
    for (const dx of [0, -TILE, TILE]) {
      for (const dy of [0, -TILE, TILE]) {
        if (x + dx < -4 || x + dx > TILE + 4 || y + dy < -4 || y + dy > TILE + 4) continue;
        pen.beginPath();
        for (let i = 0; i < 6; i++) {
          const angle = x + (i * Math.PI) / 3;
          pen.lineTo(x + dx + Math.cos(angle) * size, y + dy + Math.sin(angle) * size);
        }
        pen.fill();
      }
    }
  };
  if (sparkleOnly) {
    for (let i = 0; i < 420; i++) fleck(colors[4], 0.7 + Math.random() * 1.1, 0.75 + Math.random() * 0.25);
  } else {
    for (let i = 0; i < 26000; i++) {
      const pick = Math.random();
      const color = colors[pick < 0.24 ? 0 : pick < 0.52 ? 1 : pick < 0.78 ? 2 : pick < 0.95 ? 3 : 4];
      fleck(color, 0.6 + Math.random() * 1.1, 0.55 + Math.random() * 0.45);
    }
  }
  return canvas.toDataURL();
}

/** Paints glitter ahead of time, one square at a time so nothing stutters. */
export function warmGlitter(kinds: Glitter[]): void {
  const jobs = kinds.flatMap((kind) => [0, ...SHINES].map((i) => () => tile(kind, i)));
  const step = () => {
    jobs.shift()?.();
    if (jobs.length) setTimeout(step, 220);
  };
  setTimeout(step, 4500);
}

/** Makes the glitter available to everything inside this drawing. */
export function addGlitter(stage: Element, kinds: Glitter[] = ['gold', 'silver']): void {
  const defs = el('defs', {}, stage);
  for (const kind of kinds) {
    [0, ...SHINES].forEach((i) => {
      const href = tile(kind, i);
      const pattern = el('pattern', { id: `${kind}-${i}`, width: TILE, height: TILE, patternUnits: 'userSpaceOnUse' }, defs);
      el('image', { href, width: TILE, height: TILE }, pattern);
    });
  }
}

/** Fills an outline that is already cut with glitter. The .shine layers take turns sparkling. */
export function glitter(shape: string, kind: Glitter, parent: Element, shadowSize = 0.5): void {
  shadow(shape, parent, shadowSize);
  el('path', { d: shape, fill: `url(#${kind}-0)`, 'fill-rule': 'evenodd' }, parent);
  for (const i of SHINES) {
    el('path', { d: shape, fill: `url(#${kind}-${i})`, 'fill-rule': 'evenodd', class: `shine shine-${i}`, opacity: 0 }, parent);
  }
}

/** A folded paper fan with a glitter center. */
export function fan(parent: Element, r: number, light: string, dark: string, center: Glitter): void {
  const folds = 26;
  const at = (i: number) => {
    const angle = (i * Math.PI) / folds;
    const length = i % 2 ? r * 0.955 : r;
    return `${(Math.cos(angle) * length).toFixed(1)} ${(Math.sin(angle) * length).toFixed(1)}`;
  };
  const corners = Array.from({ length: folds * 2 }, (_, i) => at(i));
  const edge = `M${corners.join('L')}Z`;
  shadow(edge, parent, 0.8);
  el('path', { d: edge, fill: light }, parent);
  el('path', {
    d: corners.map((corner, i) => (i % 2 ? '' : `M0 0L${corner}L${at(i + 1)}Z`)).join(''),
    fill: dark,
  }, parent);
  glitter(cut(circle(0, 0, r * 0.24), 6, 0.7), center, parent);
}

/**
 * A place to hang something on strings. Returns the piece to draw in, and the
 * group to move when it drops in or gets pulled up.
 */
export function hang(parent: Element, x: number, y: number, strings: Array<[number, number]> = [[0, 0]]) {
  const drop = group(group(parent, '', `translate(${x} ${y})`), 'drop');
  const piece = group(drop, 'sway');
  for (const [dx, dy] of strings) {
    el('path', { d: `M${dx} ${dy}V-1300`, stroke: '#9b907c', 'stroke-opacity': 0.7, 'stroke-width': 1.5 }, piece);
  }
  return { drop, piece };
}

/** Paper grain over the whole screen. Painted once, so it costs nothing to keep. */
export function paintGrain(canvas: HTMLCanvasElement): void {
  const width = (canvas.width = window.innerWidth);
  const height = (canvas.height = window.innerHeight);
  const pen = canvas.getContext('2d');
  if (!pen || !width || !height) return;
  const image = pen.createImageData(width, height);
  for (let i = 0; i < image.data.length; i += 4) {
    const value = Math.random();
    image.data[i] = image.data[i + 1] = image.data[i + 2] = value > 0.5 ? 255 : 0;
    image.data[i + 3] = Math.abs(value - 0.5) * 26;
  }
  pen.putImageData(image, 0, 0);
}
