import { between, circle, cut, el, group, reseed, shadow, star } from './paper';

const INK = '#A8412F';
const PAPER = '#F5E4BC';

/** An old theater ticket behind the words on the cover, cut to fit them. Returns a way to stop watching their size. */
export function printTicket(words: HTMLElement): () => void {
  if (!words.isConnected) return () => {};
  words.querySelector('.ticket')?.remove();
  const svg = el('svg', { class: 'ticket', 'aria-hidden': 'true' });
  words.prepend(svg);

  const draw = () => {
    const [w, h] = [words.offsetWidth, words.offsetHeight];
    if (!w || !h) return;
    svg.replaceChildren();
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    reseed(1226);
    const middle = h / 2;
    const bite = 11;
    // The same shape as ever, with a bite out of each end.
    const outline = cut(
      `M3 0H${w - 3}Q${w} 0 ${w} 3V${middle - bite}A${bite} ${bite} 0 0 0 ${w} ${middle + bite}V${h - 3}Q${w} ${h} ${w - 3} ${h}` +
      `H3Q0 ${h} 0 ${h - 3}V${middle + bite}A${bite} ${bite} 0 0 0 0 ${middle - bite}V3Q0 0 3 0Z`,
      4.5, 0.42
    );
    // Punched by whoever let you in.
    const [px, py] = [w - 47, 19];
    const punch = star(6.5, 0.5).replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${(Number(x) + px).toFixed(1)} ${(Number(y) + py).toFixed(1)}`);

    const defs = el('defs', {}, svg);
    el('path', { d: outline }, el('clipPath', { id: 'ticket-edge' }, defs));
    const age = el('radialGradient', { id: 'ticket-age', cx: '50%', cy: '46%', r: '72%' }, defs);
    for (const [offset, color, alpha] of [[0, '#FFF6DC', 0.85], [0.6, '#F5E4BC', 0.2], [1, '#B98444', 0.42]] as const) {
      el('stop', { offset, 'stop-color': color, 'stop-opacity': alpha }, age);
    }

    shadow(outline, svg, 0.62, '#3a2414');
    el('path', { d: outline, fill: '#FFF9E6', transform: 'translate(0 -1.1)' }, svg);
    el('path', { d: `${outline}${punch}`, fill: PAPER, 'fill-rule': 'evenodd' }, svg);
    const inside = group(svg);
    inside.setAttribute('clip-path', 'url(#ticket-edge)');
    el('path', { d: `M0 0H${w}V${h}H0Z${punch}`, fill: 'url(#ticket-age)', 'fill-rule': 'evenodd' }, inside);

    // Flecks in the paper, and a fold from somebody's pocket.
    let flecks = '';
    for (let i = 0; i < 150; i++) flecks += circle(between(0, w), between(0, h), between(0.3, 0.95));
    el('path', { d: flecks, fill: '#8A5A2B', 'fill-opacity': 0.2 }, inside);
    const fold = w * 0.665;
    el('path', { d: `M${fold} 0Q${fold - 3} ${middle} ${fold + 1.5} ${h}`, stroke: '#8A5A2B', 'stroke-opacity': 0.2, 'stroke-width': 1.4, fill: 'none' }, inside);
    el('path', { d: `M${fold + 1.4} 0Q${fold - 1.6} ${middle} ${fold + 2.9} ${h}`, stroke: '#fff', 'stroke-opacity': 0.5, 'stroke-width': 1.1, fill: 'none' }, inside);

    // The printing: two lines around the middle, never quite lined up, and worn in places.
    const stub = 27;
    const frame = (inset: number, wobble: number) => cut(`M${stub + 7 + inset} ${7 + inset}H${w - stub - 7 - inset}V${h - 7 - inset}H${stub + 7 + inset}Z`, 7, wobble);
    const print = group(inside);
    print.setAttribute('opacity', '0.78');
    el('path', { d: frame(0, 0.22), fill: 'none', stroke: INK, 'stroke-width': 1.7, 'stroke-dasharray': '74 1.2 131 0.8 38 1.6 210 1' }, print);
    el('path', { d: frame(3.6, 0.16), fill: 'none', stroke: INK, 'stroke-width': 0.7, 'stroke-dasharray': '160 2 47 1.2 92 1.5' }, print);
    // Where it tears.
    for (const x of [stub, w - stub]) {
      let holes = '';
      for (let y = 5; y < h - 2; y += 6.2) holes += circle(x, y, 1.15);
      el('path', { d: holes, fill: '#6E4522', 'fill-opacity': 0.55 }, inside);
    }
    const small = Math.min(8.6, h / 13);
    for (const [text, x, turn] of [['ADMIT ONE', stub / 2, -90], ['No. 123126', w - stub / 2, 90]] as const) {
      // Around the bite: half above it, half below.
      const [first, second] = text.split(' ');
      const [above, below] = turn < 0 ? [second, first] : [first, second];
      for (const [word, y] of [[above, (middle - bite) / 2 + 2], [below, h - (middle - bite) / 2 - 2]] as const) {
        el('text', {
          transform: `translate(${x} ${y}) rotate(${turn})`, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': small,
          'font-weight': 500, 'letter-spacing': 0.9, 'font-family': "'Space Grotesk', sans-serif", fill: INK,
        }, print).textContent = word;
      }
    }
    // A little shade inside the punched hole.
    el('path', { d: punch, fill: 'none', stroke: '#6E4522', 'stroke-opacity': 0.4, 'stroke-width': 0.9 }, svg);
  };

  draw();
  // Its words can grow a little when the lettering loads.
  const watch = new ResizeObserver(draw);
  watch.observe(words);
  return () => watch.disconnect();
}
