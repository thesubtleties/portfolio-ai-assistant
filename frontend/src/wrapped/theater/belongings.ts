import { circle, el, group } from './paper';
import { bar, box, small } from './props';

// Things from the house that turn up again later in the story.

export function palm(parent: Element, x: number, y: number, height: number): void {
  const g = group(parent, '', `translate(${x} ${y})`);
  small(`M-8 0L-6 ${-height}H6L8 0Z`, '#5B4A42', g);
  const crown = group(g, 'windy', `translate(0 ${-height})`);
  const fronds = group(crown, 'blow');
  for (const angle of [-165, -140, -112, -90, -68, -40, -15, 12, 168]) {
    small('M0-5C26-20 58-18 80 4C56-4 26 2 0 6Z', angle % 2 ? '#4B6A4C' : '#3F5B45', group(fronds, '', `rotate(${angle})`));
  }
}

export function recliner(parent: Element, x: number, y: number): void {
  const g = group(parent, '', `translate(${x} ${y})`);
  small('M-54-16C-62-70-60-138-36-150C-14-158 14-154 24-146C36-120 34-60 34-20Z', '#6E5244', g);
  small('M-46-20C-44-66 38-68 52-54C58-40 56-18 54-6H-46Z', '#7E6050', g);
  small(box(-62, -72, 26, 70, 11), '#5F463A', g);
  small(box(38, -72, 26, 70, 11), '#5F463A', g);
  small(box(-52, -10, 106, 12, 4), '#4B372E', g);
}

/** The old computer. It comes back later, on the hill. */
export function computer(parent: Element): void {
  small(bar([-120, 0], [120, 0], 13), '#7B5A48', parent);
  small(bar([-96, 4], [-104, 92], 10), '#6A4B3C', parent);
  small(bar([96, 4], [104, 92], 10), '#6A4B3C', parent);
  small(box(-82, -40, 148, 33, 5), '#D8C9AE', parent);
  el('path', { d: 'M18-26H54M18-20H54', stroke: '#8E7F68', 'stroke-width': 3 }, parent);
  small(box(-72, -146, 128, 104, 12), '#E4D6BC', parent);
  el('path', { d: box(-58, -133, 100, 74, 12), fill: '#22303A' }, parent);
  el('path', { d: box(-58, -133, 100, 74, 12), fill: '#F3B768', opacity: 0.12, class: 'glow' }, parent);
  el('path', { d: 'M-46-116L-38-109L-46-102', stroke: '#FFF1D0', 'stroke-width': 4, fill: 'none' }, parent);
  el('path', { d: box(-32, -116, 10, 15), fill: '#FFF1D0', class: 'cursor' }, parent);
  small(bar([76, -12], [104, -12], 9), '#D8C9AE', parent);
}

/** Dick's red sweater, over the back of a chair. */
export function drapedSweater(g: Element): void {
  small('M-28-118C-42-112-47-84-43-54L-31-53C-32-78-29-96-24-108Z', '#7F2A2F', g);
  small('M28-118C42-112 46-88 41-60L30-59C31-80 29-96 24-108Z', '#7F2A2F', g);
  small('M-31-119C-14-126 14-126 31-119L32-70C14-64-14-64-32-70Z', '#8E2F33', g);
  el('path', {
    d: 'M-13-122Q0-114 13-122M-30-76Q0-69 30-76M-10-108Q-14-92-11-80M12-106Q15-94 12-82', stroke: '#5F1F25',
    'stroke-width': 2, fill: 'none', 'stroke-linecap': 'round',
  }, g);
}

/** The same sweater, folded on a seat with one sleeve hanging down. */
export function foldedSweater(g: Element): void {
  small('M-58 12C-62-14-38-24-6-24C28-24 56-18 58 6L56 30C30 38-30 38-54 30Z', '#A23339', g);
  small('M28-4C44-2 52 14 49 54L31 55C32 34 28 20 14 10Z', '#8C2A30', g);
  small('M-30-2C-46 2-52 16-48 46L-32 46C-34 30-28 20-16 12Z', '#8C2A30', g);
  el('path', { d: 'M-46-6Q-4-18 46-8M33 49H48M-46 41H-33M-10-22Q0-14 12-22', stroke: '#5F1F25', 'stroke-width': 2, fill: 'none', 'stroke-linecap': 'round' }, g);
}

/** A white Christmas tree, about 230 tall. */
export function whiteTree(g: Element): void {
  small('M-7 0V-24H7V0Z', '#8C7468', g);
  for (const [w, bottom, top] of [[70, -16, -104], [56, -72, -154], [40, -126, -208]]) {
    small(`M0 ${top}L${w} ${bottom}Q${w * 0.6} ${bottom + 9} ${w * 0.35} ${bottom + 1}Q0 ${bottom + 11} ${-w * 0.35} ${bottom + 1}Q${-w * 0.6} ${bottom + 9} ${-w} ${bottom}Z`, '#F3F1EB', g);
  }
  const lights = group(g, 'bulbs');
  for (const [x, y, color] of [
    [-34, -38, '#C4452F'], [2, -30, '#D9A441'], [38, -40, '#5E9B8B'], [-14, -62, '#D9A441'], [22, -72, '#C4452F'], [-28, -94, '#5E9B8B'],
    [8, -106, '#D9A441'], [28, -104, '#C4452F'], [-12, -138, '#C4452F'], [12, -156, '#5E9B8B'], [-2, -180, '#D9A441'],
  ] as const) el('path', { d: circle(x, y, 4.6), fill: color }, lights);
  small('M0-232L5-217L20-216L8-207L13-192L0-201L-13-192L-8-207L-20-216L-5-217Z', '#D9A441', g);
}
