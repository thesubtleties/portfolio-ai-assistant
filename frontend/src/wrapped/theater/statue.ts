import { circle, el, group } from './paper';
import { bar, box, small } from './props';

const MARBLE = '#E9E6DF';
const SHADE = '#D3CFC5';
const LINE = '#A8A398';

export interface Statue {
  body: SVGGElement;
  /** The arm that points at the sky. Turns at the shoulder. */
  point: SVGGElement;
  /** The flexed one, and its forearm. */
  flex: SVGGElement;
  forearm: SVGGElement;
}

/** A marble bodybuilder, mid-pose, on a pedestal. (0, 0) is the ground. No face, it's nobody. */
export function statue(g: Element): Statue {
  small(box(-78, -22, 156, 22, 2), SHADE, g);
  small(box(-66, -62, 132, 42, 2), MARBLE, g);
  small(box(-74, -74, 148, 14, 2), SHADE, g);
  const body = group(group(g, '', 'translate(0 -74)'), 'marble');
  const lines = (d: string, parent: Element = body, width = 2.4) =>
    el('path', { d, stroke: LINE, 'stroke-width': width, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, parent);

  for (const side of [-1, 1]) {
    small(`M${side * 4}-132C${side * 34}-140 ${side * 50}-122 ${side * 44}-92C${side * 42}-76 ${side * 40}-66 ${side * 36}-60H${side * 18}C${side * 10}-80 ${side * 4}-104 ${side * 4}-132Z`, MARBLE, body);
    small(`M${side * 18}-64H${side * 37}C${side * 52}-44 ${side * 44}-22 ${side * 38}-6H${side * 25}C${side * 24}-24 ${side * 14}-44 ${side * 18}-64Z`, MARBLE, body);
    small(bar([side * 28, -4], [side * 48, -4], 11), SHADE, body);
    lines(`M${side * 22}-70Q${side * 28}-60 ${side * 35}-69M${side * 34}-112Q${side * 38}-94 ${side * 31}-80M${side * 40}-46Q${side * 42}-32 ${side * 36}-20`);
  }
  const arm = (x: number, y: number, name: string) => group(group(body, '', `translate(${x} ${y})`), name);

  // Pointing at the sky.
  const point = arm(-50, -236, 'point');
  small(bar([0, 0], [-34, -52], 25), MARBLE, point);
  small(circle(-22, -26, 15), MARBLE, point);
  small(bar([-34, -52], [-52, -108], 18), MARBLE, point);
  small(circle(-54, -117, 10), MARBLE, point);
  small(bar([-55, -122], [-62, -146], 6), MARBLE, point);
  lines('M-34-28Q-26-38-15-34M-45-62Q-40-58-34-58', point);

  // Showing off.
  const flex = arm(50, -236, 'flex');
  small(bar([0, 0], [58, -4], 26), MARBLE, flex);
  small(circle(34, -13, 16), MARBLE, flex);
  const forearm = group(group(flex, '', 'translate(58 -4)'), 'forearm');
  small(bar([0, 0], [-12, -54], 18), MARBLE, forearm);
  small(circle(-15, -63, 11), MARBLE, forearm);
  lines('M20-20Q34-32 48-20M22 8Q38 13 52 5', flex);

  small(bar([0, -244], [2, -266], 22), SHADE, body);
  small('M-27-138C-31-168-45-192-60-226C-62-248-34-256 0-256S62-248 60-226C45-192 31-168 27-138Z', MARBLE, body);
  for (const x of [-54, 54]) small(circle(x, -235, 18), MARBLE, body);
  lines('M0-244V-150M-46-222Q-26-200-2-212M46-222Q26-200 2-212M-20-192Q-10-187-2-191M20-192Q10-187 2-191M-20-175Q-10-170-2-174M20-175Q10-170 2-174M-18-158Q-9-153-2-157M18-158Q9-153 2-157M-40-196L-30-184M40-196L30-184M-36-184L-28-173M36-184L28-173M-26-146L-9-132M26-146L9-132');
  small('M-30-146Q0-136 30-146L42-106Q24-100 6-106L0-118L-6-106Q-24-100-42-106Z', SHADE, body);
  lines('M-20-138L-26-110M20-138L26-110M-28-140Q0-131 28-140', body, 1.8);

  const head = group(body, 'marble-head', 'translate(0 -268) rotate(-10)');
  small('M-19-22C-20-42-10-50 2-50S23-42 21-22C20-6 10 4 1 4S-18-6-19-22Z', MARBLE, head);
  lines('M-2-24L-7-13H0M-12-29H-5M6-29H14', head, 1.8);
  small('M-21-18C-30-42-18-62 4-62C28-62 34-38 25-8L20-16C22-28 20-36 14-42C4-36-8-36-15-40C-19-34-20-26-21-18Z', SHADE, head);
  lines('M-12-52Q0-44 14-50M20-48Q27-36 24-20', head, 1.8);
  return { body, point, flex, forearm };
}
