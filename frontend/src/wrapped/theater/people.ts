import { catHead } from './cats';
import { circle, el, group, mix } from './paper';
import { bar, small } from './props';

type Who = 'steven' | 'mom' | 'momNow' | 'dick';

const LOOKS: Record<Who, { skin: string; hair: string; shirt: string; pants: string }> = {
  steven: { skin: '#E3B08F', hair: '#5A4334', shirt: '#4B4A55', pants: '#2F3A4E' },
  mom: { skin: '#E8B99C', hair: '#BDB6AA', shirt: '#25242B', pants: '#5E6E86' },
  momNow: { skin: '#E8B99C', hair: '#2B272B', shirt: '#7C3A4A', pants: '#5E6E86' },
  dick: { skin: '#E0A78B', hair: '#5E5B59', shirt: '#8E2F33', pants: '#4A5364' },
};
const LINE = '#4A2F28';

/** A head and shoulders, with the chin at about (0, 0). */
function bust(g: Element, look: Who, smiling = true): void {
  const { skin, hair, shirt } = LOOKS[look];
  const who = look === 'momNow' ? 'mom' : look;
  if (who === 'mom') small('M-38 14C-46-16-42-62 0-66C42-62 46-16 38 14C26 20 18 16 16 8H-16C-18 16-26 20-38 14Z', hair, g);
  if (who === 'steven') small('M-34 14C-32-2 32-2 34 14C30 26-30 26-34 14Z', mix(shirt, '#ffffff', 0.12), g); // hood
  small(bar([0, -6], [0, 16], 18), mix(skin, '#8A4A3A', 0.18), g);
  if (who === 'dick') small('M-15 12C-9 20 9 20 15 12L17 15C11 25-11 25-17 15Z', '#F3EFE6', g); // the tee under his sweater
  if (who !== 'mom') for (const x of [-29, 29]) small(circle(x, -26, 6), skin, g);
  small('M-28-32C-28-56-16-62 0-62S28-56 28-32C28-10 14 3 0 3S-28-10-28-32Z', skin, g);

  if (who === 'steven') {
    el('path', { d: 'M-27-22C-24-6-12 3 0 3S24-6 27-22C20-15 14-13 0-13S-20-15-27-22Z', fill: hair, 'fill-opacity': 0.26 }, g);
    small('M-30-34C-34-56-24-66-16-68L-18-78L-6-71L-4-83L6-72L15-80L16-69C28-64 33-54 30-34C27-44 24-50 16-52C4-49-10-50-18-52C-25-49-27-43-30-34Z', hair, g);
  } else if (who === 'dick') {
    // Short, neat, and combed to the side.
    small('M-29-32C-33-52-26-68-6-70C14-73 32-64 29-32C27-42 25-48 20-54C6-54-8-57-18-55C-24-50-27-43-29-32Z', hair, g);
    // Salt and pepper: gray all through it, most at the sides.
    el('path', { d: 'M-29-33C-31-41-29-49-25-54L-21-51C-25-45-27-40-28-32ZM29-33C31-41 29-49 25-55L20-52C25-46 27-41 28-32Z', fill: '#A8A5A1' }, g);
    el('path', {
      d: 'M-21-58C-14-65-4-68 5-68M-17-56C-7-63 6-65 17-62M-10-56C0-61 12-62 22-57M-23-54C-20-59-17-62-12-65M2-58C10-60 18-58 23-53M-4-66C4-69 12-68 19-64',
      stroke: '#B9B6B1', 'stroke-width': 1.3, 'stroke-opacity': 0.85, fill: 'none', 'stroke-linecap': 'round',
    }, g);
    el('path', {
      d: 'M-24-34H-5V-28C-5-20-9-18-14-18C-21-18-24-22-24-28ZM5-34H24V-28C24-22 21-18 14-18C9-18 5-20 5-28ZM-5-33Q0-36 5-33M-7-37H7M-24-32L-29-33M24-32L29-33',
      fill: '#ffffff', 'fill-opacity': 0.2, stroke: '#9A7B4E', 'stroke-width': 2,
    }, g);
  } else {
    small('M-30-24C-36-52-20-68 4-68C28-66 36-46 31-22C28-38 20-50 6-54C-6-46-22-44-30-24Z', hair, g);
  }
  const eyes = group(g, 'eyes');
  for (const x of [-12, 12]) el('path', { d: circle(x, -28, 2.6), fill: LINE }, eyes);
  el('path', { class: 'mouth', d: smiling ? 'M-9-10Q0-2 9-10' : 'M-6-9H6', stroke: LINE, 'stroke-width': 2.2, fill: 'none', 'stroke-linecap': 'round' }, g);
  el('path', { d: 'M-1-25Q4-19-1-18', stroke: mix(skin, '#8A4A3A', 0.45), 'stroke-width': 1.8, fill: 'none', 'stroke-linecap': 'round' }, g);
}

/**
 * Sitting on a tall stool. (x, y) is the middle of the seat. `side` is which way
 * the table is: -1 left, 1 right, 0 for sitting behind it.
 */
export function seated(parent: Element, who: Who, x: number, y: number, side: -1 | 0 | 1, arms = true): void {
  const g = group(group(parent, '', `translate(${x} ${y})`), `person ${who}`);
  const { skin, shirt, pants } = LOOKS[who];
  const sleeve = mix(shirt, who === 'dick' ? '#000000' : '#ffffff', 0.12);
  if (side === 0) {
    for (const leg of [-1, 1]) {
      small(bar([leg * 13, -4], [leg * 17, 62], 20), pants, g);
      small(bar([leg * 15, 68], [leg * 23, 68], 13), '#2A2226', g);
    }
  } else {
    small(bar([-side * 6, -8], [side * 34, -4], 24), pants, g);
    small(bar([side * 36, -2], [side * 30, 62], 19), pants, g);
    small(bar([side * 26, 68], [side * 48, 68], 13), '#2A2226', g);
  }
  small('M-27 4C-31-40-30-74-18-86H18C30-74 31-40 27 4Z', shirt, g);
  if (side === 0 && !arms) {
    // Whoever asked for no arms is drawing their own.
  } else if (side === 0) {
    small(bar([-24, -70], [-36, -34], 15), sleeve, g);
    small(bar([24, -70], [36, -34], 15), sleeve, g);
  } else {
    small(bar([side * 8, -72], [side * 20, -42], 15), sleeve, g);
    small(bar([side * 20, -42], [side * 50, -48], who.startsWith('mom') ? 11 : 13), who === 'mom' ? skin : sleeve, g);
    small(circle(side * 54, -49, 7), skin, g);
  }
  bust(group(g, 'head', `translate(${side * 4} -94)`), who);
}

/** Head on a pillow, eyes shut. Has .eyes and .lids, and a .mouth. */
export function sleeper(parent: Element, x: number, y: number, scale: number): void {
  const g = group(parent, 'sleeper', `translate(${x} ${y}) scale(${scale})`);
  bust(g, 'steven', true);
  el('path', { d: 'M-16-27Q-12-23-8-27M8-27Q12-23 16-27', class: 'lids', stroke: LINE, 'stroke-width': 2, fill: 'none', 'stroke-linecap': 'round' }, g);
}

/** Steven standing on the scooter, heading right. (0, 0) is the ground between its wheels. */
export function scooterRider(g: Element): void {
  const { skin, shirt, pants } = LOOKS.steven;
  const sleeve = mix(shirt, '#ffffff', 0.12);
  // The backpack: a roomy main part, a front pocket, a handle and a water bottle.
  const pack = group(g, 'backpack', 'translate(-14 -108) rotate(12)');
  el('path', { d: 'M-16-33C-18-44-4-44-5-33', stroke: '#1C1D22', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }, pack);
  small('M4-34C-14-37-29-32-31-16L-33 20C-33 28-28 31-20 31H4Z', '#3A3C45', pack);
  small('M-22-4C-34-5-40 0-40 8V20C-40 27-36 30-29 30H-20Z', '#565A65', pack);
  el('path', { d: 'M-27-19C-20-26-10-28 1-27M-37 7C-33 3-28 2-23 3', stroke: '#8B8F99', 'stroke-width': 1.8, fill: 'none', 'stroke-linecap': 'round' }, pack);
  small('M-15 3H-4V25H-15Z', '#7F97A3', pack);
  small('M-19 13H0V30H-19Z', '#565A65', pack);

  small(bar([-9, -82], [-14, -30], 17), mix(pants, '#000000', 0.18), g);
  small(bar([-16, -26], [-4, -26], 10), '#2A2226', g);
  small(bar([-6, -82], [6, -54], 18), pants, g);
  small(bar([6, -54], [4, -30], 16), pants, g);
  small(bar([4, -26], [17, -26], 10), '#2A2226', g);
  small('M-22-78C-26-104-20-130-8-138H12C20-126 18-98 12-78Z', shirt, g);
  bust(group(g, 'head', 'translate(5 -143) rotate(4) scale(.74)'), 'steven');
  el('path', { d: 'M-9-135C4-130 8-112-4-96L-17-90', stroke: '#1C1D22', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }, g); // strap
  small(bar([3, -124], [21, -108], 13), sleeve, g);
  small(bar([21, -108], [41, -124], 12), sleeve, g);
  small(circle(44, -127, 6), skin, g);
}

/** At a laptop, seen through a window. (x, y) is the middle of the sill. */
export function atLaptop(parent: Element, x: number, y: number, scale: number, smiling = false): void {
  const g = group(parent, '', `translate(${x} ${y}) scale(${scale})`);
  small('M-34 4C-36-24-28-40-18-44H18C28-40 36-24 34 4Z', LOOKS.steven.shirt, g);
  bust(group(g, 'head', 'translate(0 -48)'), 'steven', smiling);
  small('M-30 4L-25-26H25L30 4Z', '#2B2C33', g);
  el('path', { d: circle(0, -11, 3.4), fill: '#9AA3AE' }, g);
}

/** Steven's head, facing away. The chin would be at (0, 0). */
function backOfHead(g: Element): void {
  const { skin, hair } = LOOKS.steven;
  small(bar([0, 0], [0, 14], 18), skin, g);
  for (const ear of [-29, 29]) small(circle(ear, -26, 6), skin, g);
  small('M-29-26C-31-56-18-68-14-68L-16-80L-4-72L-1-84L8-73L17-80L17-67C30-60 31-44 29-26C27-8 14 2 0 2S-27-8-29-26Z', hair, g);
}

/** Steven from behind, with Pi in the bubble backpack. (x, y) is between his feet. */
export function traveler(parent: Element, x: number, y: number, scale: number): void {
  const g = group(group(parent, '', `translate(${x} ${y}) scale(${scale})`), 'traveler');
  const { skin, shirt, pants } = LOOKS.steven;
  // His suitcase.
  small(bar([74, -66], [58, -104], 5), '#3A3F4A', g);
  small('M56-72H102C106-72 108-70 108-66V-14C108-9 106-7 102-7H60C56-7 54-9 54-14V-66C54-70 54-72 56-72Z', '#3E7C82', g);
  el('path', { d: 'M68-64V-14M81-64V-14M94-64V-14', stroke: '#000', 'stroke-opacity': 0.16, 'stroke-width': 3 }, g);
  for (const wheel of [64, 98]) small(circle(wheel, -4, 6), '#2A2226', g);

  for (const side of [-1, 1]) {
    small(bar([side * 14, -98], [side * 16, -10], 23), pants, g);
    small(bar([side * 14, -5], [side * 24, -5], 13), '#2A2226', g);
  }
  small('M-34-92C-38-140-36-176-20-188H20C36-176 38-140 34-92Z', shirt, g);
  small(bar([-32, -172], [-42, -108], 17), mix(shirt, '#ffffff', 0.1), g);
  small(bar([32, -172], [52, -112], 17), mix(shirt, '#ffffff', 0.1), g);
  small(circle(-43, -98, 8), skin, g);
  small(circle(56, -104, 8), skin, g);
  backOfHead(group(g, '', 'translate(0 -196)'));

  // The backpack, bubble side out.
  small('M-42-90C-46-130-46-164-32-176C-18-186 18-186 32-176C46-164 46-130 42-90C30-82-30-82-42-90Z', '#43464E', g);
  small('M-32-96H32V-112C20-106-20-106-32-112Z', '#33363D', g);
  el('path', { d: circle(0, -142, 34), fill: '#D5DFE2' }, g);
  catHead(g, 'pi', 0, -119, 0.72);
  el('path', { d: circle(0, -142, 34), fill: '#EAF4F7', 'fill-opacity': 0.2, stroke: '#2B2D33', 'stroke-width': 4 }, g);
  el('path', { d: 'M-20-156C-16-166-8-170 0-170', stroke: '#ffffff', 'stroke-opacity': 0.75, 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }, g);
}

export interface Stranger {
  skin: string;
  hair: string;
  shirt: string;
  long?: boolean;
  /** Facing away. */
  away?: boolean;
}

/** Someone made up. The chin is at (0, 0). */
export function stranger(parent: Element, { skin, hair, shirt, long, away }: Stranger, x: number, y: number, scale: number): void {
  const g = group(group(parent, '', `translate(${x} ${y}) scale(${scale})`), 'stranger');
  if (long) small('M-36 16C-42-20-38-64 0-66C38-64 42-20 36 16Z', hair, g);
  small('M-34 34C-34 10-20 4 0 4S34 10 34 34Z', shirt, g);
  small('M-27-32C-27-54-16-60 0-60S27-54 27-32C27-10 14 3 0 3S-27-10-27-32Z', skin, g);
  if (away) {
    small(long ? 'M-31 12C-38-24-34-68 0-69C34-68 38-24 31 12Z' : 'M-29-30C-32-58-20-69 0-69S32-58 29-30C28-12 14-6 0-6S-28-12-29-30Z', hair, g);
    return;
  }
  small(long ? 'M-29-26C-34-54-18-68 2-68C26-66 34-46 29-24C26-42 14-50 2-54C-10-48-22-42-29-26Z' : 'M-29-32C-33-56-20-69 0-69S33-56 29-32C26-46 18-51 0-51S-26-46-29-32Z', hair, g);
  for (const eye of [-11, 11]) el('path', { d: circle(eye, -28, 2.6), fill: LINE }, g);
  el('path', { d: 'M-8-11Q0-3 8-11', stroke: LINE, 'stroke-width': 2.2, fill: 'none', 'stroke-linecap': 'round' }, g);
}

type Hand = [x: number, y: number];

/**
 * A whole person, facing you, about 178 tall with their feet at (x, y). Hands
 * are measured from the feet, so people can hold on to each other.
 */
export function figure(
  parent: Element, look: Stranger | 'steven' | 'steven away', x: number, y: number, scale: number,
  hands: [left: Hand, right: Hand] = [[-34, -52], [34, -52]]
): SVGGElement {
  const g = group(group(parent, '', `translate(${x} ${y}) scale(${scale})`), 'figure');
  const { skin, shirt } = typeof look === 'string' ? LOOKS.steven : look;
  const pants = typeof look === 'string' ? LOOKS.steven.pants : mix(shirt, '#26304A', 0.72);
  for (const side of [-1, 1]) {
    small(bar([side * 11, -52], [side * 13, -8], 18), pants, g);
    small(bar([side * 11, -4], [side * 19, -4], 10), '#2A2226', g);
  }
  small('M-25-46C-29-74-28-100-17-108H17C28-100 29-74 25-46Z', shirt, g);
  hands.forEach(([hx, hy], i) => {
    const side = i === 0 ? -1 : 1;
    small(bar([side * 21, -99], [hx, hy], 12), mix(shirt, '#ffffff', 0.12), g);
    small(circle(hx, hy, 6.5), skin, g);
  });
  const head = group(g, '', 'translate(0 -112) scale(.92)');
  if (look === 'steven') bust(head, 'steven');
  else if (look === 'steven away') backOfHead(head);
  else stranger(head, look, 0, 0, 1);
  return g;
}

export interface Dancer {
  /** Move this one around the stage. */
  spot: SVGGElement;
  /** Bounce this one. */
  body: SVGGElement;
  /** Turn these to lift them: the left one clockwise, the right one the other way. */
  arms: SVGGElement[];
}

/** Like figure, but with arms that can move. */
export function dancer(parent: Element, look: Stranger | 'steven' | 'steven away', x: number, y: number, scale: number): Dancer {
  const spot = group(group(parent, '', `translate(${x} ${y})`), 'dancer');
  const body = group(group(spot, '', `scale(${scale})`), 'body');
  const { skin, shirt } = typeof look === 'string' ? LOOKS.steven : look;
  const pants = typeof look === 'string' ? LOOKS.steven.pants : mix(shirt, '#26304A', 0.72);
  for (const side of [-1, 1]) {
    small(bar([side * 11, -52], [side * 13, -8], 18), pants, body);
    small(bar([side * 11, -4], [side * 19, -4], 10), '#2A2226', body);
  }
  small('M-25-46C-29-74-28-100-17-108H17C28-100 29-74 25-46Z', shirt, body);
  const arms = [-1, 1].map((side) => {
    const arm = group(group(body, '', `translate(${side * 21} -99)`), 'arm');
    small(bar([0, 0], [side * 13, 46], 12), mix(shirt, '#ffffff', 0.12), arm);
    small(circle(side * 13, 48, 6.5), skin, arm);
    return arm;
  });
  const head = group(body, 'head', 'translate(0 -112) scale(.92)');
  if (look === 'steven') bust(head, 'steven');
  else if (look === 'steven away') backOfHead(head);
  else stranger(head, look, 0, 0, 1);
  return { spot, body, arms };
}

/** Head and shoulders, for riding along behind something. */
export function passenger(parent: Element, look: Stranger | 'steven' | 'momNow' | 'dick', x: number, y: number, scale: number): SVGGElement {
  const g = group(group(parent, '', `translate(${x} ${y}) scale(${scale})`), 'passenger');
  small('M-30 70V20C-28 8-14 4 0 4S28 8 30 20V70Z', typeof look === 'string' ? LOOKS[look].shirt : look.shirt, g);
  if (typeof look === 'string') bust(g, look);
  else stranger(g, look, 0, 0, 1);
  return g;
}
