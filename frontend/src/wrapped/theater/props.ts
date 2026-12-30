import { gsap } from 'gsap';
import { circle, el, group, mix, paper } from './paper';

// Cut paper things that more than one set can use. Each is drawn around its
// own (0, 0), which sits on the ground.

type Point = [x: number, y: number];
interface Options {
  step?: number;
  wobble?: number;
  shadowSize?: number;
}
const SMALL: Options = { step: 6, wobble: 0.5, shadowSize: 0.4 };

/** Paper lit for a colored set: a darker shadow and a softer edge. */
export const card = (d: string, fill: string, parent: Element, options: Options = {}): void =>
  paper(d, fill, parent, { shadowColor: '#160a18', edge: mix(fill, '#ffffff', 0.22), ...options });
export const small = (d: string, fill: string, parent: Element): void => card(d, fill, parent, SMALL);

export const blob = (x: number, y: number, rx: number, ry: number): string =>
  `M${x - rx} ${y}C${x - rx} ${y - ry * 1.35} ${x + rx} ${y - ry * 1.35} ${x + rx} ${y}` +
  `C${x + rx} ${y + ry * 1.3} ${x - rx} ${y + ry * 1.3} ${x - rx} ${y}Z`;

/** A thick line with round ends. */
export function bar([x, y]: Point, [u, v]: Point, width: number): string {
  const length = Math.hypot(u - x, v - y);
  const dx = ((-(v - y) / length) * width) / 2;
  const dy = (((u - x) / length) * width) / 2;
  const r = width / 2;
  return (
    `M${x + dx} ${y + dy}L${u + dx} ${v + dy}A${r} ${r} 0 0 0 ${u - dx} ${v - dy}` +
    `L${x - dx} ${y - dy}A${r} ${r} 0 0 0 ${x + dx} ${y + dy}Z`
  );
}

export const box = (x: number, y: number, w: number, h: number, r = 0): string =>
  `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}` +
  `H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;

export function tree(parent: Element, x: number, y: number, scale: number, kind: 'pine' | 'round', color: string): void {
  const g = group(group(parent, '', `translate(${x} ${y}) scale(${scale})`), 'tree');
  if (kind === 'round') {
    small('M-7 6L-4-70H4L8 6Z', '#2A1A28', g);
    small(blob(0, -104, 46, 56), color, g);
    small(blob(20, -84, 28, 30), mix(color, '#ffffff', 0.1), g);
    return;
  }
  small('M-7 6L-5-40H5L7 6Z', '#2A1A28', g);
  for (const [w, bottom, top] of [[62, -24, -92], [50, -66, -132], [36, -106, -172]]) {
    small(
      `M0 ${top}C${w * 0.25} ${top + 36} ${w * 0.6} ${bottom - 16} ${w} ${bottom}` +
      `C${w * 0.6} ${bottom + 9} ${w * 0.3} ${bottom - 4} 0 ${bottom + 7}` +
      `C${-w * 0.3} ${bottom - 4} ${-w * 0.6} ${bottom + 9} ${-w} ${bottom}` +
      `C${-w * 0.6} ${bottom - 16} ${-w * 0.25} ${top + 36} 0 ${top}Z`,
      color, g
    );
  }
}

export const cloud = (parent: Element, s: number, color: string): void =>
  card(
    `M${-90 * s} ${22 * s}C${-120 * s} ${20 * s} ${-116 * s} ${-16 * s} ${-78 * s} ${-14 * s}` +
    `C${-74 * s} ${-48 * s} ${-24 * s} ${-54 * s} ${-10 * s} ${-28 * s}C${8 * s} ${-50 * s} ${54 * s} ${-42 * s} ${52 * s} ${-12 * s}` +
    `C${92 * s} ${-18 * s} ${104 * s} ${20 * s} ${76 * s} ${22 * s}Z`,
    color, parent, { step: 9, shadowSize: 0.8 }
  );

/** Give it the class "wheel" so it can be found and spun. */
export function wheel(parent: Element, x: number, y: number, r: number, tire: string, rim: string): void {
  const g = group(group(parent, '', `translate(${x} ${y})`), 'wheel');
  small(circle(0, 0, r), tire, g);
  el('path', { d: circle(0, 0, r * 0.66), fill: rim }, g);
  const spokes = [0, 60, 120].map((degrees) => {
    const cos = Math.cos((degrees * Math.PI) / 180) * r * 0.64;
    const sin = Math.sin((degrees * Math.PI) / 180) * r * 0.64;
    return `M${-cos} ${-sin}L${cos} ${sin}`;
  });
  el('path', { d: spokes.join(''), stroke: tire, 'stroke-width': r * 0.12 }, g);
  el('path', { d: circle(0, 0, r * 0.16), fill: tire }, g);
}

interface Rider {
  hip: Point;
  neck: Point;
  hand: Point;
  knee: Point;
  foot: Point;
  scale?: number;
  shirt: string;
  pants: string;
  helmet: string;
}

export function rider(parent: Element, { hip, neck, hand, knee, foot, scale: s = 1, shirt, pants, helmet }: Rider): void {
  const sleeve = mix(shirt, '#000000', 0.12);
  const elbow: Point = [(neck[0] + hand[0]) / 2, (neck[1] + hand[1]) / 2 + 9 * s];
  small(bar(hip, knee, 17 * s), pants, parent);
  small(bar(knee, foot, 14 * s), pants, parent);
  small(bar([foot[0] - 3 * s, foot[1] + 3 * s], [foot[0] + 11 * s, foot[1] + 3 * s], 10 * s), '#241820', parent);
  small(bar(hip, neck, 31 * s), shirt, parent);
  small(bar([neck[0], neck[1] + 4 * s], elbow, 12 * s), sleeve, parent);
  small(bar(elbow, hand, 11 * s), sleeve, parent);
  const x = neck[0] + (neck[0] - hip[0]) * 0.32 + 3 * s;
  const y = neck[1] - 31 * s;
  small(circle(x, y, 21 * s), helmet, parent);
  el('path', {
    d: `M${x + 2 * s} ${y - 7 * s}Q${x + 20 * s} ${y - 9 * s} ${x + 21.5 * s} ${y + 3 * s}Q${x + 12 * s} ${y + 7 * s} ${x + 3 * s} ${y + 5 * s}Z`,
    fill: '#241820',
  }, parent);
}

/** Clears a set: what's on the ground falls, what's on strings gets pulled up. */
export function strike(stage: Element, done: () => void): void {
  gsap.timeline({ onComplete: done })
    .to(stage.querySelectorAll('.drop'), { y: '-=1300', duration: 1.3, ease: 'power2.in', stagger: 0.05 }, 0)
    .to([...stage.querySelectorAll('.ground')].reverse(), {
      y: '+=1100', rotation: () => gsap.utils.random(-14, 14), transformOrigin: '50% 0%',
      duration: 1.25, ease: 'back.in(1.25)', stagger: 0.09,
    }, 0);
}
