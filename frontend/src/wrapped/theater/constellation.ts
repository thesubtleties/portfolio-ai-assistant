import { circle, el, group, star } from './paper';
import { small } from './props';

type Spot = [x: number, y: number];
const line = (spots: Spot[]) => `M${spots.map((spot) => spot.join(' ')).join('L')}`;

const HEAD: Spot[] = [[64, -168], [72, -192], [94, -202], [116, -192], [124, -168], [112, -144], [90, -136], [72, -146], [64, -168]];
/** Him in his recliner, and her next to him. */
const THREADS: Spot[][] = [
  [[152, -170], [168, -110], [92, 14], [-86, 14], [-196, 0]],
  [[92, 14], [66, 78], [-60, 78], [-86, 14]],
  [[96, -48], [-52, -48], [-86, 14]],
  HEAD,
  [[90, -136], [104, -104], [58, -22], [-84, -38], [-188, -22], [-198, -52]],
  [[104, -104], [44, -78], [-34, -60]],
];
const CAT: Spot[][] = [
  [[-300, -28], [-306, -78], [-288, -60], [-264, -60], [-246, -78], [-252, -28], [-276, -14], [-300, -28]],
  [[-294, -16], [-314, 78], [-238, 78], [-258, -16]],
  [[-238, 78], [-206, 72], [-202, 40], [-216, 30]],
];
const STARS: Spot[] = [
  [152, -170], [168, -110], [92, 14], [-86, 14], [-196, 0], [66, 78], [-60, 78], [64, -168], [94, -202], [124, -168], [90, -136],
  [58, -22], [-84, -38], [-198, -52], [-34, -60], [-306, -78], [-246, -78], [-314, 78], [-238, 78], [-216, 30], [-276, -14],
];
/** These hang on strings you can see. */
const HUNG = [0, 8, 13, 15, 16];

/** Just stars, until the threads get tied. Has .thread, .hers and .star-dot. */
export function constellation(parent: Element): SVGGElement {
  const g = group(parent, 'constellation');
  for (const i of HUNG) el('path', { d: `M${STARS[i].join(' ')}V-2600`, stroke: '#9b907c', 'stroke-opacity': 0.28, 'stroke-width': 1.4 }, g);
  const tie = (spots: Spot[], who: string) =>
    el('path', { d: line(spots), class: `thread ${who}`, pathLength: 1, 'stroke-dasharray': '1 2', 'stroke-dashoffset': 1, stroke: '#F3E3BC', 'stroke-opacity': 0.8, 'stroke-width': 2.4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', fill: 'none' }, g);
  THREADS.forEach((spots) => tie(spots, 'him'));
  // His glasses.
  el('path', { d: `${circle(81, -168, 8)}${circle(104, -168, 8)}M89-168H96`, class: 'glasses', stroke: '#F3E3BC', 'stroke-width': 2, fill: 'none', opacity: 0 }, g);
  CAT.forEach((spots) => tie(spots, 'her'));
  STARS.forEach(([x, y], i) => small(star(i % 3 ? 8 : 11, 0.34, 4), '#FBEFCF', group(group(g, '', `translate(${x} ${y})`), 'star-dot')));
  // Her eyes.
  for (const x of [-287, -265]) small(star(7, 0.42, 4), '#93E06F', group(group(g, '', `translate(${x} -44)`), 'star-dot hers'));
  return g;
}
