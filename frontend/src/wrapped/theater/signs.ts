import { ICONS } from '../credits';
import { catHead } from './cats';
import { TV_LETTERS } from './logo';
import { circle, cut, el, group, star } from './paper';
import { bar, box, card, small } from './props';

// The signs on the last page are real links, so they live in the page itself.
// These cut them out of the same paper as everything else.

const words = (g: Element, text: string, x: number, y: number, size: number, fill: string, font: string) => {
  el('text', { x, y, 'text-anchor': 'middle', 'font-size': size, 'font-weight': 500, 'font-family': font, fill }, g).textContent = text;
};

/** Each is drawn on a 120 by 120 square. */
const SIGNS: Record<string, (g: Element) => void> = {
  linkedin(g) {
    card(box(8, 8, 104, 104, 13), '#0A66C2', g, { step: 8, wobble: 0.6 });
    small(box(27, 49, 16, 44), '#FFFFFF', g);
    small(circle(35, 34, 9.5), '#FFFFFF', g);
    small('M52 49H67V56C71 50 77 47.5 84 47.5C97 47.5 101 56 101 69V93H85.5V72C85.5 65 83.5 61 77 61C70.5 61 67.5 65.5 67.5 72V93H52Z', '#FFFFFF', g);
  },
  github(g) {
    card(circle(60, 60, 53), '#24292F', g, { step: 8, wobble: 0.6 });
    el('path', { d: ICONS.github, transform: 'translate(14.4 15.5) scale(3.8)', fill: '#FFFFFF' }, g);
  },
  email(g) {
    card(box(5, 24, 110, 76, 4), '#F4E7CB', g, { step: 8, wobble: 0.6 });
    small('M7 97L47 58H73L113 97Z', '#EAD8B2', g);
    small('M7 27H113L64 70Q60 73 56 70Z', '#FBF2DD', g);
    small(circle(60, 66, 12), '#C4452F', g);
    small('M60 73C51 67 53 60 57 60C59 60 60 61.5 60 63C60 61.5 61 60 63 60C67 60 69 67 60 73Z', '#EE8573', g);
  },
  site(g) {
    card(box(5, 20, 110, 82, 9), '#2C3E50', g, { step: 8, wobble: 0.6 });
    el('path', { d: cut(box(12, 27, 96, 68, 5), 6, 0.4), fill: 'none', stroke: '#F2C879', 'stroke-width': 2 }, g);
    const logo = group(g, '', 'translate(-31.5 -11) scale(.179)');
    for (const letter of TV_LETTERS) el('path', { d: cut(letter, 7, 0.8), fill: '#F8F6F0' }, logo);
    words(g, '.dev', 60, 85, 17, '#F2C879', "'Space Grotesk', sans-serif");
  },
  thoughts(g) {
    small(circle(26, 105, 5), '#FFFDF6', g);
    small(circle(37, 94, 8), '#FFFDF6', g);
    card('M26 78C6 78 0 54 18 46C14 26 38 14 52 25C62 8 92 12 94 32C114 32 122 58 104 69C102 84 80 90 70 80C60 90 36 90 26 78Z', '#FFFDF6', g, { step: 7, wobble: 0.6 });
    words(g, 'Thoughts', 60, 60, 25, '#3A6491', "'Crimson Text', serif");
  },
};

/** A little something from the part of the story each song plays over, 44 by 44. */
const SONGS: Record<string, (g: Element) => void> = {
  star: (g) => small(star(20), '#FFF3CC', group(g, '', 'translate(22 23)')),
  city(g) {
    small(box(3, 20, 11, 22), '#F2A65A', g);
    small('M16 42V12L18 3L20 11H26L28 3L30 12V42Z', '#FFD9A0', g);
    small(box(32, 17, 10, 25), '#F2A65A', g);
  },
  sunset(g) {
    small(circle(22, 20, 13), '#FFE3A8', g);
    small('M0 42C8 26 32 24 44 42Z', '#5A2B40', g);
  },
  cat: (g) => catHead(g, 'mocha', 22, 41, 0.6),
  umbrella(g) {
    small(bar([22, 12], [22, 40], 3), '#F2EADB', g);
    small('M2 24C5-2 39-2 42 24Q35.5 18 29 24Q22 18 15 24Q8.5 18 2 24Z', '#D8483F', g);
  },
};

export function cutSigns(root: HTMLElement): void {
  root.querySelectorAll<SVGElement>('svg[data-sign]').forEach((svg) => {
    svg.replaceChildren();
    svg.setAttribute('viewBox', '0 0 120 120');
    SIGNS[svg.dataset.sign!](svg);
  });
  root.querySelectorAll<SVGElement>('svg[data-song]').forEach((svg) => SONGS[svg.dataset.song!](svg));
  root.querySelectorAll<SVGElement>('svg[data-paper]').forEach((svg) => card(box(3, 3, 194, 114, 4), svg.dataset.paper!, svg, { step: 9, wobble: 0.8 }));
}
