import { circle, el } from './paper';
import { bar, blob, small } from './props';

// Each is about 120 wide, sitting on (0, 0).

export function taco(g: Element): void {
  small('M-52 0C-50-46-26-66 4-66S58-44 60 0Z', '#C9862F', g);
  small('M-50-8C-56-30-40-34-38-46C-28-46-26-62-12-62C-4-72 12-72 20-62C34-62 38-48 48-42C48-30 62-24 56-8Z', '#6E9A4B', g);
  for (const [x, y] of [[-32, -36], [-6, -56], [24, -52], [44, -30]]) small(circle(x, y, 7), '#C4452F', g);
  small('M-58 4C-54-36-28-54 2-54S60-34 64 4Z', '#E8B04E', g);
}

const plate = (g: Element, width: number) => {
  small(`M${-width} -4C${-width * 0.7} 14 ${width * 0.7} 14 ${width} -4Z`, '#F4F0E6', g);
};

export function pasta(g: Element): void {
  small('M-58-26C-54 8-26 14 0 14S54 8 58-26Z', '#3F6C78', g);
  small('M-54-26C-46-58-22-64 0-64S46-58 54-26C30-18-30-18-54-26Z', '#E9C46F', g);
  el('path', { d: 'M-42-34C-30-52-12-54-6-40S14-26 24-42S44-46 44-32M-30-26C-20-40 0-34 10-28M-16-54C-4-62 14-58 22-50', stroke: '#C79A45', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }, g);
  small(blob(0, -58, 26, 11), '#B8402E', g);
  small(circle(-8, -68, 9), '#7B4630', g);
  small(circle(12, -67, 9), '#7B4630', g);
}

export function gyro(g: Element): void {
  plate(g, 62);
  small('M-54-6C-58-40-30-62 4-60C40-58 60-34 54-6Z', '#E6CFA0', g);
  small('M-44-26C-46-50-24-66 2-64C30-62 50-48 46-26C30-34 10-36 0-34S-28-34-44-26Z', '#8A4B32', g);
  for (const [x, y, color] of [[-26, -52, '#7FA653'], [0, -60, '#C4452F'], [24, -53, '#7FA653'], [-10, -48, '#F2EEE4'], [14, -46, '#B58CB0']] as const) small(blob(x, y, 11, 6), color, g);
  small('M-54-6C-56-28-36-42-8-42C24-42 56-30 54-6Z', '#F0DDB4', g);
}

export function steak(g: Element): void {
  plate(g, 76);
  small('M-54-8C-64-34-34-48-6-44C16-54 48-42 50-22C52-8 20-2 0-4C-20 2-48 4-54-8Z', '#6E3526', g);
  small('M-44-14C-48-30-28-38-6-36C14-42 36-36 38-24C28-14 10-14-4-14C-18-10-38-6-44-14Z', '#8A4532', g);
  el('path', { d: 'M-34-32L-22-16M-14-36L-2-18M8-38L18-18', stroke: '#4B2118', 'stroke-width': 4, 'stroke-linecap': 'round' }, g);
  small(bar([44, -14], [60, -28], 6), '#6E9A4B', g);
  small(bar([50, -10], [68, -18], 6), '#7FA653', g);
}
