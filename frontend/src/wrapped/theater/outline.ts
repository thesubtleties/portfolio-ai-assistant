// Walks along the outline of a shape. Browsers can do this too, but slowly
// enough that building a whole set would make the page stutter.

type Point = [x: number, y: number];
const CURVE_STEPS = 28;

/** An arc, as points. This is the conversion from the SVG specification. */
function arc([x1, y1]: Point, rx: number, ry: number, turn: number, large: number, sweep: number, [x2, y2]: Point): Point[] {
  if (!rx || !ry) return [[x2, y2]];
  const phi = (turn * Math.PI) / 180;
  const [cos, sin] = [Math.cos(phi), Math.sin(phi)];
  const [dx, dy] = [(x1 - x2) / 2, (y1 - y2) / 2];
  const [px, py] = [cos * dx + sin * dy, -sin * dx + cos * dy];
  const grow = Math.sqrt(Math.max(1, (px / rx) ** 2 + (py / ry) ** 2));
  const [a, b] = [Math.abs(rx) * grow, Math.abs(ry) * grow];
  const under = Math.max(0, (a * b) ** 2 - (a * py) ** 2 - (b * px) ** 2) / ((a * py) ** 2 + (b * px) ** 2 || 1);
  const k = (large === sweep ? -1 : 1) * Math.sqrt(under);
  const [qx, qy] = [(k * a * py) / b, (-k * b * px) / a];
  const [cx, cy] = [cos * qx - sin * qy + (x1 + x2) / 2, sin * qx + cos * qy + (y1 + y2) / 2];
  const from = Math.atan2((py - qy) / b, (px - qx) / a);
  let sweepBy = Math.atan2((-py - qy) / b, (-px - qx) / a) - from;
  if (sweep && sweepBy < 0) sweepBy += Math.PI * 2;
  if (!sweep && sweepBy > 0) sweepBy -= Math.PI * 2;
  const steps = Math.max(8, Math.ceil(Math.abs(sweepBy) * 24));
  return Array.from({ length: steps }, (_, i): Point => {
    const angle = from + (sweepBy * (i + 1)) / steps;
    const [u, v] = [a * Math.cos(angle), b * Math.sin(angle)];
    return [cos * u - sin * v + cx, sin * u + cos * v + cy];
  });
}

const SIZES: Record<string, number> = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };

function flatten(d: string): Point[] {
  const out: Point[] = [];
  let at: Point = [0, 0];
  let start: Point = [0, 0];
  let bend: Point | null = null; // the last control point, for S and T
  let before = '';
  for (const [, letter, rest] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
    const type = letter.toUpperCase();
    const relative = letter !== type;
    const numbers = (rest.match(/-?(?:\d+\.?\d*|\.\d+)/g) ?? []).map(Number);
    const size = SIZES[type];
    for (let i = 0; i === 0 || (size > 0 && i < numbers.length); i += size || 1) {
      const n = numbers.slice(i, i + size);
      const [ox, oy] = relative ? at : [0, 0];
      const spot = (k: number): Point => [n[k] + ox, n[k + 1] + oy];
      let end: Point = at;
      let control: Point | null = null;
      if (type === 'Z') {
        end = start;
        out.push(end);
      } else if (type === 'M' || type === 'L') {
        end = spot(0);
        out.push(end);
        if (type === 'M' && i === 0) start = end;
      } else if (type === 'H' || type === 'V') {
        end = type === 'H' ? [n[0] + ox, at[1]] : [at[0], n[0] + oy];
        out.push(end);
      } else if (type === 'A') {
        end = [n[5] + ox, n[6] + oy];
        out.push(...arc(at, n[0], n[1], n[2], n[3], n[4], end));
      } else {
        const mirrored: Point = bend && (type === 'S' ? 'CS' : 'QT').includes(before) ? [2 * at[0] - bend[0], 2 * at[1] - bend[1]] : at;
        const cubic = type === 'C' || type === 'S';
        const first = type === 'C' || type === 'Q' ? spot(0) : mirrored;
        const second = type === 'C' ? spot(2) : type === 'S' ? spot(0) : first;
        end = spot(size - 2);
        control = second;
        for (let k = 1; k <= CURVE_STEPS; k++) {
          const p = k / CURVE_STEPS;
          const q = 1 - p;
          const mixed = (axis: 0 | 1) =>
            cubic
              ? q ** 3 * at[axis] + 3 * q * q * p * first[axis] + 3 * q * p * p * second[axis] + p ** 3 * end[axis]
              : q * q * at[axis] + 2 * q * p * first[axis] + p * p * end[axis];
          out.push([mixed(0), mixed(1)]);
        }
      }
      at = end;
      bend = control;
      before = type;
    }
  }
  return out;
}

/** How long an outline is, and where you are after walking some of it. */
export function outline(d: string): { length: number; at: (distance: number) => Point } {
  const points = flatten(d);
  const lengths = [0];
  for (let i = 1; i < points.length; i++) {
    lengths.push(lengths[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  }
  let i = 1; // walks forward, so going around in order is quick
  return {
    length: lengths[lengths.length - 1],
    at(distance) {
      if (points.length < 2) return points[0] ?? [0, 0];
      if (distance < lengths[i - 1]) i = 1;
      while (i < points.length - 1 && lengths[i] < distance) i++;
      const part = lengths[i] - lengths[i - 1];
      const p = part ? Math.min(1, Math.max(0, (distance - lengths[i - 1]) / part)) : 0;
      return [
        points[i - 1][0] + (points[i][0] - points[i - 1][0]) * p,
        points[i - 1][1] + (points[i][1] - points[i - 1][1]) * p,
      ];
    },
  };
}
