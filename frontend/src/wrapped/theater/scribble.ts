import { write } from '../handwriting';
import { el, group } from './paper';

type Spot = [x: number, y: number];
const POINTS = 18;

/** A mess of marker, all one line. */
const TANGLE =
  'M-88-196C-70-240-34-236-30-196S-74-140-86-172S-20-238 14-214S34-128-8-132S-46-206 4-226S88-226 82-178S26-118 22-160S70-240 92-206' +
  'S62-124 22-136S-62-120-90-140S-58-226-16-208S38-146 64-130S96-168 66-196S-34-226-60-188';

const smooth = (spots: Spot[]) => {
  let d = `M${spots[0][0].toFixed(1)} ${spots[0][1].toFixed(1)}`;
  for (let i = 1; i < spots.length - 1; i++) {
    const [[x, y], [u, v]] = [spots[i], spots[i + 1]];
    d += `Q${x.toFixed(1)} ${y.toFixed(1)} ${((x + u) / 2).toFixed(1)} ${((y + v) / 2).toFixed(1)}`;
  }
  const [x, y] = spots[spots.length - 1];
  return `${d}L${x.toFixed(1)} ${y.toFixed(1)}`;
};

/**
 * One long scribble that sorts itself out into words. Every pen stroke of the
 * words starts as its own piece of the scribble, then finds its place.
 */
export function scribble(parent: Element, lines: string[], top: number, lineHeight: number, scale: number) {
  const g = group(parent, 'scribble');
  const ruler = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  const along = (d: string, from: number, to: number): Spot[] => {
    ruler.setAttribute('d', d);
    const length = ruler.getTotalLength();
    return Array.from({ length: POINTS }, (_, i) => {
      const point = ruler.getPointAtLength(length * (from + ((to - from) * i) / (POINTS - 1)));
      return [point.x, point.y];
    });
  };
  const letters: Spot[][] = lines.flatMap((line, row) => {
    const [{ width, strokes }] = write(line);
    return strokes.map(({ x, d, transform }) => {
      const [, lift, tilt] = transform.match(/translate\(\S+ (\S+)\) rotate\((\S+)\)/)!.map(Number);
      const [cos, sin] = [Math.cos((tilt * Math.PI) / 180), Math.sin((tilt * Math.PI) / 180)];
      return along(d, 0, 1).map(([px, py]): Spot => [
        (x + px * cos - py * sin - width / 2) * scale,
        top + row * lineHeight + (lift + px * sin + py * cos) * scale,
      ]);
    });
  });
  const pieces = letters.map((to, i) => ({
    to,
    from: along(TANGLE, i / letters.length, (i + 1) / letters.length),
    path: el('path', { pathLength: 1, 'stroke-dasharray': '1 2', stroke: '#C4564A', 'stroke-width': 3.4, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g),
    // Not in reading order, so it's a surprise what it says.
    wait: ((i * 11) % letters.length) / letters.length,
  }));

  return {
    /** Both run from 0 to 1: how much is drawn, and how sorted out it is. */
    show(drawn: number, sorted: number) {
      pieces.forEach(({ from, to, path, wait }, i) => {
        const part = Math.min(1, Math.max(0, drawn * pieces.length - i));
        path.setAttribute('stroke-dashoffset', String(1 - part));
        path.setAttribute('opacity', part > 0 ? '1' : '0');
        const t = Math.min(1, Math.max(0, sorted * 1.9 - wait * 0.9));
        const p = t * t * t * (t * (t * 6 - 15) + 10);
        // Everything loosens and swirls on its way over.
        const swirl = Math.sin(p * Math.PI) * 15;
        path.setAttribute('d', smooth(from.map(([x, y], k): Spot => [
          x + (to[k][0] - x) * p + Math.cos(k * 0.55 + i) * swirl,
          y + (to[k][1] - y) * p + Math.sin(k * 0.55 + i) * swirl,
        ])));
        path.setAttribute('stroke', `rgb(${[[196, 44], [86, 74], [74, 112]].map(([a, b]) => Math.round(a + (b - a) * p)).join(' ')})`);
      });
    },
  };
}
