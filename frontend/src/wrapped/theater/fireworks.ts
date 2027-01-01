import { gsap } from 'gsap';
import { catchingUp } from './direct';

const GOLD = ['#FFF6D8', '#FFE7A3', '#F6CB66', '#E0A544', '#C98A3A'];

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  color: string;
  /** Its place in a shape, if it's part of one. */
  home?: [x: number, y: number];
  /** Where it has been, newest last. */
  trail: Array<[x: number, y: number, age: number]>;
}

/**
 * Slow golden fireworks that hang and shimmer. They're painted on a canvas
 * behind the paper, because this many sparkles would be too much for shapes.
 */
export function createFireworks(stage: SVGGElement) {
  const svg = stage.ownerSVGElement;
  const holder = svg?.parentElement;
  if (!svg || !holder) return { launch() {}, spell() {}, stop() {} };
  const canvas = document.createElement('canvas');
  holder.insertBefore(canvas, svg);
  const pen = canvas.getContext('2d');
  const density = Math.min(1.5, window.devicePixelRatio || 1);
  const [width, height] = [window.innerWidth, window.innerHeight];
  canvas.width = width * density;
  canvas.height = height * density;
  // The same fit as the drawing.
  const fit = (svg as SVGSVGElement).getScreenCTM();
  const k = (fit?.a ?? 1) * density;
  const [left, top] = [(fit?.e ?? 0) * density, (fit?.f ?? 0) * density];

  let rockets: Array<{ x: number; y: number; from: number; to: number; age: number; size: number; shape?: Array<[number, number]> }> = [];
  let sparks: Spark[] = [];
  let last = 0;
  let running = false;

  const burst = (x: number, y: number, size: number) => {
    const count = Math.round(70 + size * 0.16);
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = size * (0.45 + 0.55 * Math.sqrt(Math.random()));
      sparks.push({
        x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - size * 0.12, age: 0,
        life: 3.4 + Math.random() * 1.9, color: GOLD[1 + Math.floor(Math.random() * 4)], trail: [],
      });
    }
  };

  /** Opens like any other, then every spark finds its place and glitters there. */
  const form = (x: number, y: number, shape: Array<[number, number]>) => {
    for (const home of shape) {
      sparks.push({ x, y, vx: 0, vy: 0, age: 0, life: 6.2 + Math.random() * 1.6, color: GOLD[1 + Math.floor(Math.random() * 3)], home, trail: [] });
    }
  };
  const HELD = 4.6;

  const dot = (x: number, y: number, size: number, alpha: number, color: string) => {
    pen!.globalAlpha = Math.min(1, alpha);
    pen!.fillStyle = color;
    pen!.fillRect(left + (x - size / 2) * k, top + (y - size / 2) * k, size * k, size * k);
  };

  const tick = (time: number) => {
    if (gsap.globalTimeline.paused()) {
      last = time;
      return;
    }
    const step = Math.min(0.05, time - last || 0.016);
    last = time;
    pen!.clearRect(0, 0, canvas.width, canvas.height);
    rockets = rockets.filter((rocket) => {
      rocket.age += step;
      const p = Math.min(1, rocket.age / 1.5);
      rocket.y = rocket.from + (rocket.to - rocket.from) * (1 - (1 - p) ** 2);
      for (let i = 0; i < 9; i++) dot(rocket.x + (Math.random() - 0.5) * 3, rocket.y + i * 7 * (1.2 - p), 2.4, (1 - i / 9) * Math.random(), GOLD[1]);
      if (p < 1) return true;
      if (rocket.shape) form(rocket.x, rocket.y, rocket.shape);
      burst(rocket.x, rocket.y, rocket.size);
      return false;
    });
    sparks = sparks.filter((spark) => {
      spark.age += step;
      if (spark.age > spark.life) return false;
      if (spark.home && spark.age < HELD) {
        const pull = 1 - Math.exp(-3.1 * step);
        spark.x += (spark.home[0] - spark.x) * pull;
        spark.y += (spark.home[1] - spark.y) * pull;
        for (let i = 0; i < 2; i++) dot(spark.x + (Math.random() - 0.5) * 6, spark.y + (Math.random() - 0.5) * 6, 1.4 + Math.random() * 1.4, Math.random() * 0.8, spark.color);
      } else {
        const drag = Math.exp(-1.45 * step);
        spark.vx *= drag;
        spark.vy = spark.vy * drag + 44 * step;
        spark.x += spark.vx * step;
        spark.y += spark.vy * step;
      }
      const newest = spark.trail.at(-1);
      if (!newest || Math.hypot(spark.x - newest[0], spark.y - newest[1]) > 4.5) spark.trail.push([spark.x, spark.y, 0]);
      const left = 1 - spark.age / spark.life;
      const glow = Math.min(1, left * 1.7);
      for (const bit of spark.trail) {
        bit[2] += step;
        const fresh = 1 - bit[2] / 1.7;
        // Skipping some every time is what makes it glitter.
        if (fresh > 0 && Math.random() < 0.5) dot(bit[0], bit[1] + bit[2] * 9, 1 + fresh * 1.5, fresh * glow * (0.35 + Math.random() * 0.65), Math.random() < 0.12 ? '#FFFFFF' : spark.color);
      }
      while (spark.trail.length && spark.trail[0][2] > 1.7) spark.trail.shift();
      dot(spark.x, spark.y, spark.home ? 3.8 : 3.2, glow * (0.6 + Math.random() * 0.4), GOLD[0]);
      return true;
    });
    if (rockets.length || sparks.length) return;
    running = false;
    gsap.ticker.remove(tick);
    pen!.clearRect(0, 0, canvas.width, canvas.height);
  };

  const send = (x: number, y: number, size: number, shape?: Array<[number, number]>) => {
    if (!pen || catchingUp.now) return;
    rockets.push({ x, y: 940, from: 940, to: y, age: 0, size, shape });
    if (running) return;
    running = true;
    last = 0;
    gsap.ticker.add(tick);
  };

  return {
    launch: (x: number, y: number, size: number) => send(x, y, size),
    /** Goes up from the middle and opens into a shape. */
    spell: (x: number, y: number, shape: Array<[number, number]>) => send(x, y, 150, shape),
    stop() {
      gsap.ticker.remove(tick);
      canvas.remove();
    },
  };
}
