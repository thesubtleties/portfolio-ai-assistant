import { circle, el, group, mix } from './paper';
import { bar, small } from './props';

type Who = 'steven' | 'mom' | 'dick';

const LOOKS: Record<Who, { skin: string; hair: string; shirt: string; pants: string }> = {
  steven: { skin: '#E3B08F', hair: '#5A4334', shirt: '#4B4A55', pants: '#2F3A4E' },
  mom: { skin: '#E8B99C', hair: '#D9BD85', shirt: '#25242B', pants: '#5E6E86' },
  dick: { skin: '#D99E80', hair: '#3E332E', shirt: '#E6D9B8', pants: '#6B6458' },
};
const LINE = '#4A2F28';

/** A head and shoulders, with the chin at about (0, 0). */
function bust(g: Element, who: Who, smiling = true): void {
  const { skin, hair, shirt } = LOOKS[who];
  if (who === 'mom') small('M-38 14C-46-16-42-62 0-66C42-62 46-16 38 14C26 20 18 16 16 8H-16C-18 16-26 20-38 14Z', hair, g);
  if (who === 'steven') small('M-34 14C-32-2 32-2 34 14C30 26-30 26-34 14Z', mix(shirt, '#ffffff', 0.12), g); // hood
  small(bar([0, -6], [0, 16], 18), mix(skin, '#8A4A3A', 0.18), g);
  if (who !== 'mom') for (const x of [-29, 29]) small(circle(x, -26, 6), skin, g);
  small('M-28-32C-28-56-16-62 0-62S28-56 28-32C28-10 14 3 0 3S-28-10-28-32Z', skin, g);

  if (who === 'steven') {
    el('path', { d: 'M-27-22C-24-6-12 3 0 3S24-6 27-22C20-15 14-13 0-13S-20-15-27-22Z', fill: hair, 'fill-opacity': 0.26 }, g);
    small('M-30-34C-34-56-24-66-16-68L-18-78L-6-71L-4-83L6-72L15-80L16-69C28-64 33-54 30-34C27-44 24-50 16-52C4-49-10-50-18-52C-25-49-27-43-30-34Z', hair, g);
  } else if (who === 'dick') {
    small('M-30-30C-35-54-24-70 2-70C26-70 35-54 30-30C28-42 26-48 20-52C6-49-8-54-14-58C-20-52-27-46-30-30Z', hair, g);
    el('path', {
      d: 'M-24-34H-5V-28C-5-20-9-18-14-18C-21-18-24-22-24-28ZM5-34H24V-28C24-22 21-18 14-18C9-18 5-20 5-28ZM-5-33Q0-36 5-33M-7-37H7M-24-32L-29-33M24-32L29-33',
      fill: '#ffffff', 'fill-opacity': 0.22, stroke: '#8F8778', 'stroke-width': 2,
    }, g);
  } else {
    small('M-30-24C-36-52-20-68 4-68C28-66 36-46 31-22C28-38 20-50 6-54C-6-46-22-44-30-24Z', hair, g);
  }
  for (const x of [-12, 12]) el('path', { d: circle(x, -28, 2.6), fill: LINE }, g);
  el('path', { d: smiling ? 'M-9-10Q0-2 9-10' : 'M-6-9H6', stroke: LINE, 'stroke-width': 2.2, fill: 'none', 'stroke-linecap': 'round' }, g);
  el('path', { d: 'M-1-25Q4-19-1-18', stroke: mix(skin, '#8A4A3A', 0.45), 'stroke-width': 1.8, fill: 'none', 'stroke-linecap': 'round' }, g);
}

/**
 * Sitting on a tall stool. (x, y) is the middle of the seat. `side` is which way
 * the table is: -1 left, 1 right, 0 for sitting behind it.
 */
export function seated(parent: Element, who: Who, x: number, y: number, side: -1 | 0 | 1): void {
  const g = group(group(parent, '', `translate(${x} ${y})`), `person ${who}`);
  const { skin, shirt, pants } = LOOKS[who];
  const sleeve = mix(shirt, who === 'dick' ? '#7A6A48' : '#ffffff', 0.12);
  if (side !== 0) {
    small(bar([-side * 6, -8], [side * 34, -4], 24), pants, g);
    small(bar([side * 36, -2], [side * 30, 62], 19), pants, g);
    small(bar([side * 26, 68], [side * 48, 68], 13), '#2A2226', g);
  }
  small('M-27 4C-31-40-30-74-18-86H18C30-74 31-40 27 4Z', shirt, g);
  if (side === 0) {
    small(bar([-24, -70], [-36, -34], 15), sleeve, g);
    small(bar([24, -70], [36, -34], 15), sleeve, g);
  } else {
    small(bar([side * 8, -72], [side * 20, -42], 15), sleeve, g);
    small(bar([side * 20, -42], [side * 50, -48], who === 'mom' ? 11 : 13), who === 'mom' ? skin : sleeve, g);
    small(circle(side * 54, -49, 7), skin, g);
  }
  bust(group(g, 'head', `translate(${side * 4} -94)`), who);
}

/** At a laptop, seen through a window. (x, y) is the middle of the sill. */
export function atLaptop(parent: Element, x: number, y: number, scale: number): void {
  const g = group(parent, '', `translate(${x} ${y}) scale(${scale})`);
  small('M-34 4C-36-24-28-40-18-44H18C28-40 36-24 34 4Z', LOOKS.steven.shirt, g);
  bust(group(g, 'head', 'translate(0 -48)'), 'steven', false);
  small('M-30 4L-25-26H25L30 4Z', '#2B2C33', g);
  el('path', { d: circle(0, -11, 3.4), fill: '#9AA3AE' }, g);
}
