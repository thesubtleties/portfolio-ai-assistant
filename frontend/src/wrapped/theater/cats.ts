import { circle, cut, el, group, mix } from './paper';
import { bar, blob, small } from './props';

interface Coat {
  fur: string;
  eyes: string;
  /** Chest, chin and paws. */
  white?: string;
  stripes?: string;
  patches?: string;
  size?: number;
  width?: number;
  fluffy?: boolean;
  shortTail?: boolean;
}

export const CATS = {
  mocha: { fur: '#211D24', eyes: '#D9A441' },
  pi: { fur: '#8F8A96', eyes: '#A9BE6A' },
  bizzy: { fur: '#94785A', eyes: '#B9B25A', stripes: '#4E3B2C', white: '#C9B08E', size: 1.12, width: 1.18 },
  maggie: { fur: '#1F1E24', eyes: '#A9C06A', white: '#F1EDE6', size: 1.1, width: 0.86 },
  baby: { fur: '#8B8781', eyes: '#9DB46B', white: '#E6DFD6', stripes: '#5E5B58', patches: '#D3A27C', size: 0.92, fluffy: true, shortTail: true },
} satisfies Record<string, Coat>;
export type CatName = keyof typeof CATS;

const HEAD = 'M-28-88C-31-104-28-112-28-130L-12-117C-4-120 4-120 12-117L28-130C28-112 31-104 28-88C25-70 12-64 0-64S-25-70-28-88Z';

/** Just the head, for peeking over things. Its chin rests on (0, 0). */
export function catHead(parent: Element, name: CatName, x: number, y: number, scale: number): void {
  const g = group(group(parent, '', `translate(${x} ${y}) scale(${scale})`), `cat-head ${name}`);
  face(group(g, '', 'translate(0 64)'), CATS[name]);
}

function face(g: Element, coat: Coat): void {
  small(HEAD, coat.fur, g);
  const inner = mix(coat.fur, '#E9A9A0', 0.35);
  el('path', { d: 'M-24-112L-23-122L-14-115ZM24-112L23-122L14-115Z', fill: inner }, g);
  if (coat.patches) el('path', { d: cut('M-20-108C-10-116-4-110-6-100C-10-92-20-94-20-108Z', 4, 0.5) + cut('M10-84C20-88 25-82 20-75C14-71 8-76 10-84Z', 4, 0.5), fill: coat.patches }, g);
  if (coat.stripes) el('path', { d: 'M-7-116L-5-104M0-118V-103M7-116L5-104M-27-88L-18-86M27-88L18-86M-25-80L-17-80M25-80L17-80', stroke: coat.stripes, 'stroke-width': 2.6, 'stroke-linecap': 'round', fill: 'none' }, g);
  if (coat.white) el('path', { d: cut('M0-88C8-88 13-80 11-73C8-66 4-65 0-65S-8-66-11-73C-13-80-8-88 0-88Z', 4, 0.4), fill: coat.white }, g);
  const eyes = group(g, 'eyes');
  for (const x of [-11, 11]) {
    el('ellipse', { cx: x, cy: -92, rx: 5, ry: 5.2, fill: coat.eyes }, eyes);
    el('ellipse', { cx: x, cy: -92, rx: 2, ry: 4.4, fill: '#14121a' }, eyes);
  }
  el('path', { d: 'M-3-82H3L0-78.5Z', fill: '#C98078' }, g);
  el('path', { d: 'M0-78.5V-76M0-76Q-4-72-7-75M0-76Q4-72 7-75', stroke: coat.white ? '#7b6a66' : '#8d8088', 'stroke-width': 1.3, fill: 'none' }, g);
}

/** Sitting, facing you. The middle of its paws is at (x, y). */
export function cat(parent: Element, name: CatName, x: number, y: number, scale: number, flip = false): void {
  const coat: Coat = CATS[name];
  const s = scale * (coat.size ?? 1);
  const g = group(group(parent, '', `translate(${x} ${y}) scale(${(flip ? -s : s) * (coat.width ?? 1)} ${s})`), `cat ${name}`);
  const tail = group(g, 'tail');
  small(
    coat.shortTail
      ? 'M24-6C44-2 58-8 58-20C57-30 46-28 45-20C42-16 34-18 30-22Z'
      : 'M24-4C54 4 82-8 80-38C79-54 66-54 66-42C68-24 52-16 30-22Z',
    coat.fur, tail
  );
  const body = coat.fluffy
    ? 'M-36 0L-42-8L-40-16L-46-24L-39-32L-42-42L-33-48L-34-58L-24-62L-18-74H18L24-62L34-58L33-48L42-42L39-32L46-24L40-16L42-8L36 0Z'
    : 'M-34 0C-43-30-31-66-17-76H17C31-66 43-30 34 0Z';
  small(body, coat.fur, g);
  if (coat.patches) el('path', { d: cut('M-32-34C-22-44-14-34-20-24C-28-18-36-24-32-34Z', 4, 0.6), fill: coat.patches }, g);
  if (coat.stripes) el('path', { d: 'M-37-20L-24-18M-37-32L-25-29M-33-44L-23-40M37-20L24-18M37-32L25-29M33-44L23-40', stroke: coat.stripes, 'stroke-width': 3.4, 'stroke-linecap': 'round', fill: 'none' }, g);
  if (coat.white) el('path', { d: cut('M0-66C11-64 15-46 11-28C8-14 4-8 0-8S-8-14-11-28C-15-46-11-64 0-66Z', 4, 0.5), fill: coat.white }, g);
  for (const paw of [-12, 12]) small(blob(paw, -4, 10, 5), coat.white ?? mix(coat.fur, '#ffffff', 0.08), g);
  face(g, coat);
}

/** Curled up asleep. */
export function sleepingCat(parent: Element, name: CatName, x: number, y: number, scale: number): void {
  const coat: Coat = CATS[name];
  const g = group(group(parent, '', `translate(${x} ${y}) scale(${scale})`), `cat ${name}`);
  small('M-58 0C-70-24-44-50-4-50C38-50 66-28 58 0Z', coat.fur, g);
  if (coat.stripes) el('path', { d: 'M-6-48L-4-34M10-48L12-34M26-44L26-32M-22-46L-18-34', stroke: coat.stripes, 'stroke-width': 3.4, 'stroke-linecap': 'round' }, g);
  if (coat.patches) el('path', { d: cut('M22-26C34-34 46-24 40-12C30-6 18-14 22-26Z', 5, 0.6), fill: coat.patches }, g);
  small('M-62-10C-66-22-62-30-63-42L-50-34C-46-36-42-36-38-34L-26-41C-26-30-22-22-26-10C-32 2-56 2-62-10Z', mix(coat.fur, '#ffffff', 0.07), g);
  el('path', { d: 'M-55-16Q-51-12-47-16M-41-16Q-37-12-33-16', stroke: mix(coat.fur, coat.fur < '#4' ? '#ffffff' : '#000000', 0.5), 'stroke-width': 1.8, fill: 'none', 'stroke-linecap': 'round' }, g);
  if (coat.white) small(circle(-44, -6, 6), coat.white, g);
  small(coat.shortTail ? bar([38, -3], [54, -5], 11) : bar([-10, -3], [54, -5], 11), coat.fur, g);
}

/** Sitting with its back to you, looking out at something. */
export function catFromBehind(parent: Element, name: CatName, x: number, y: number, scale: number): void {
  const coat: Coat = CATS[name];
  const g = group(group(parent, '', `translate(${x} ${y}) scale(${scale})`), `cat ${name}`);
  small('M22-8C54 6 88-8 86-40C85-58 72-56 72-44C72-26 52-20 30-24Z', coat.fur, group(g, 'tail'));
  small('M-37 0C-48-30-34-66-20-78H20C34-66 48-30 37 0Z', coat.fur, g);
  small('M-27-88C-30-104-27-112-28-132L-12-118C-4-121 4-121 12-118L28-132C27-112 30-104 27-88C24-72 12-68 0-68S-24-72-27-88Z', coat.fur, group(g, 'head'));
  el('path', { d: 'M0-60C3-40 3-22 0-8', stroke: mix(coat.fur, '#ffffff', 0.14), 'stroke-width': 2, fill: 'none', 'stroke-linecap': 'round' }, g);
}

/** Lying down with its head up, looking at you. */
export function lyingCat(parent: Element, name: CatName, x: number, y: number, scale: number): void {
  const coat: Coat = CATS[name];
  const g = group(group(parent, '', `translate(${x} ${y}) scale(${scale})`), `cat ${name}`);
  small('M-48 0C-56-22-36-44 0-46C40-48 66-28 60 0Z', coat.fur, g);
  small(bar([34, -4], [62, -10], 11), coat.fur, g);
  small(blob(-44, -4, 12, 6), mix(coat.fur, '#ffffff', 0.08), g);
  small(blob(-22, -3, 12, 6), mix(coat.fur, '#ffffff', 0.08), g);
  face(group(g, '', 'translate(-34 50)'), coat);
}
