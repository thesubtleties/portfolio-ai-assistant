import { gsap } from 'gsap';
import { between } from './paper';

interface RainOptions {
  drops: number;
  /** Degrees, leaning left as it falls. */
  lean: number;
  color: string;
  width: number;
  length: [shortest: number, longest: number];
  /** Seconds to fall the height of the drawing. */
  time: number;
  /** Half of what the screen can see. */
  half: number;
}

/**
 * Rain over the whole scene. It gets a canvas of its own, because moving it
 * inside the drawing meant drawing the whole street again for every frame.
 * Turn it up and down with `alpha`.
 */
export function createRain(stage: SVGGElement, { drops, lean, color, width, length, time, half }: RainOptions) {
  const rain = { alpha: 0, falling: false, stop() {} };
  const spread = Math.max(1, half / 800);
  const all = Array.from({ length: drops }, () => ({ x: 800 + between(-950, 950) * spread, y: between(0, 1000), length: between(...length) }));
  const svg = stage.ownerSVGElement;
  const pen = document.createElement('canvas').getContext('2d');
  if (!svg?.parentElement || !pen) return rain;
  const canvas = pen.canvas;
  svg.after(canvas);
  const density = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = window.innerWidth * density;
  canvas.height = window.innerHeight * density;
  const fit = svg.getScreenCTM();
  const [k, left, top] = [(fit?.a ?? 1) * density, (fit?.e ?? 0) * density, (fit?.f ?? 0) * density];
  let fallen = 0;
  let last = 0;
  let drawn = false;

  const tick = (now: number) => {
    const step = Math.min(0.1, now - last);
    last = now;
    const paused = gsap.globalTimeline.paused();
    if (paused && drawn) return;
    if (rain.alpha <= 0) {
      if (drawn) pen.clearRect(0, 0, canvas.width, canvas.height);
      drawn = false;
      return;
    }
    if (rain.falling && !paused) fallen = (fallen + (step * 1000) / time) % 1000;
    drawn = true;
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, canvas.width, canvas.height);
    pen.setTransform(k, 0, 0, k, left, top);
    pen.translate(800, 450);
    pen.rotate((lean * Math.PI) / 180);
    pen.translate(-800, -450);
    pen.globalAlpha = rain.alpha;
    pen.strokeStyle = color;
    pen.lineWidth = width;
    pen.lineCap = 'round';
    pen.beginPath();
    for (const drop of all) {
      // Above and below too, so the lean never leaves a bare corner.
      for (let y = ((drop.y + fallen) % 1000) - 1000; y < 1150; y += 1000) {
        if (y < -250) continue;
        pen.moveTo(drop.x, y);
        pen.lineTo(drop.x, y + drop.length);
      }
    }
    pen.stroke();
  };
  gsap.ticker.add(tick);
  rain.stop = () => {
    gsap.ticker.remove(tick);
    canvas.remove();
  };
  return rain;
}
