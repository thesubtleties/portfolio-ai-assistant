import { gsap } from 'gsap';
import { cat, catFromBehind, lyingCat, sleepingCat } from './cats';
import { calm, direct, recolor, type Act } from './direct';
import { between, circle, el, group, random, reseed } from './paper';
import { sleeper } from './people';
import { bar, blob, box, card, small } from './props';
import type { SceneFactory } from './scene';

const VIEW = { left: 452, top: 352, width: 696, height: 452 };
const FLOOR = 804;

/** The apartment, looking out the open balcony door. */
function balcony(g: Element): void {
  const { left, top, width, height } = VIEW;
  const id = 'balcony-view';
  el('path', { d: box(left, top, width, height) }, el('clipPath', { id }, g));
  const view = el('g', { 'clip-path': `url(#${id})` }, g);
  el('path', { d: box(left, top, width, height), fill: '#55688F', class: 'sky' }, view);
  small(circle(570, 446, 34), '#F1E6CE', group(view, 'moon'));
  card('M380 690L520 640L640 668L790 616L930 664L1060 628L1240 676V860H380Z', '#39476B', group(view, 'hills'), { step: 18 });

  // The tree right outside. Its leaves are the only thing that changes.
  const tree = group(view, 'outside');
  small('M1010 830C1004 720 1012 640 990 560L1012 552C1030 630 1034 720 1046 830Z', '#4F3D37', tree);
  for (const [a, b, w] of [[[1002, 600], [900, 486], 13], [[996, 570], [1010, 430], 12], [[1010, 590], [1108, 480], 12], [[944, 536], [866, 540], 8], [[958, 550], [930, 440], 8], [[1060, 534], [1072, 430], 8]] as const) {
    small(bar([...a], [...b], w), '#4F3D37', tree);
  }
  const leaves = group(tree, 'leaves');
  for (const [x, y, rx, ry] of [[892, 494, 66, 46], [1100, 478, 66, 48], [946, 430, 74, 48], [1048, 416, 76, 48], [1000, 494, 78, 50], [866, 546, 44, 30]]) {
    small(blob(x, y, rx, ry), '#4A6A4D', group(leaves, 'clump'));
  }
  const blossoms = group(tree, 'blossoms');
  for (let i = 0; i < 46; i++) {
    el('path', { d: circle(between(836, 1140), between(394, 556), between(3.5, 6)), fill: random() > 0.5 ? '#F3D3D8' : '#E9B4C0' }, blossoms);
  }
  const falling = group(view, 'falling');
  for (let i = 0; i < 20; i++) {
    small(blob(between(620, 1130), between(380, 600), 7, 4), random() > 0.5 ? '#C9713C' : '#D99A45', group(falling, 'leaf'));
  }
  const snow = group(view, 'snow');
  for (let i = 0; i < 70; i++) {
    const [x, y, r] = [between(left, left + width), between(top - 460, top), between(1.8, 4)];
    for (const repeat of [0, 460]) el('circle', { cx: x, cy: y + repeat, r, fill: '#F4F4F2' }, snow);
  }
  const rain = group(group(view, 'rain', 'rotate(8 800 560)'), 'drops');
  for (let i = 0; i < 70; i++) {
    const [x, y, length] = [between(left - 60, left + width + 60), between(top - 540, top - 40), between(16, 34)];
    for (const repeat of [0, 540]) {
      el('path', { d: `M${x} ${y + repeat}V${y + repeat + length}`, stroke: '#C3CEDF', 'stroke-width': 2.2, 'stroke-opacity': 0.6, 'stroke-linecap': 'round' }, rain);
    }
  }

  // The balcony itself.
  small(box(430, 768, 740, 60), '#5C5358', view);
  for (let x = 470; x < 1150; x += 32) small(bar([x, 650], [x, 768], 6), '#24222A', view);
  small(bar([440, 648], [1160, 648], 11), '#24222A', view);
  const settled = group(view, 'settled-snow');
  small('M440 645C520 634 640 640 760 636S1010 642 1160 636V648H440Z', '#F0F0EE', settled);
  small('M430 770C560 760 700 768 860 762S1080 766 1170 762V778H430Z', '#E4E6E8', settled);

  // Her perch, where she'd stay for hours.
  small(bar([738, 728], [730, 794], 8), '#6A4B3C', view);
  small(bar([822, 728], [830, 794], 8), '#6A4B3C', view);
  small(box(718, 716, 124, 13, 4), '#7B5A48', view);
  small(blob(780, 712, 56, 9), '#A8584E', view);
  catFromBehind(view, 'mocha', 780, 710, 1.12);

  // The door frame, and the room we're standing in.
  small(box(left - 16, top - 16, width + 32, 16), '#6E5B57', g);
  small(box(left - 16, top, 16, height), '#6E5B57', g);
  small(box(left + width, top, 16, height), '#6E5B57', g);
  card('M396 330H476C470 480 490 660 466 806H388C400 640 392 480 396 330Z', '#6A4E57', g, { step: 16 });
  card('M1204 330H1124C1130 480 1110 660 1134 806H1212C1200 640 1208 480 1204 330Z', '#6A4E57', g, { step: 16 });
  small(bar([372, 332], [1228, 332], 9), '#8C7468', g);
  card(`M-900 ${FLOOR}H2500V990H-900Z`, '#33292D', g, { step: 40 });
  catFromBehind(g, 'pi', 590, 846, 0.98);
}

/** Night. She always came to lie right next to him. */
function bedroom(g: Element): void {
  card(`M-900 ${FLOOR}H2500V990H-900Z`, '#2B2429', group(g, 'floor'), { step: 40 });
  el('ellipse', { cx: 1096, cy: 560, rx: 330, ry: 250, fill: 'url(#lamp-light)', class: 'lamplight' }, g);
  small(box(1066, 690, 104, 120, 4), '#5A4238', g);
  small(circle(1118, 730, 5), '#C9A24E', g);
  small(bar([1118, 688], [1118, 632], 7), '#8C7468', g);
  const shade = group(g, 'lampshade');
  small('M1084 640L1096 584H1140L1152 640Z', '#F0C98A', shade);

  card('M520 700V520C520 486 548 474 580 474H1000C1032 474 1060 486 1060 520V700Z', '#6B4A3D', g, { step: 16 });
  el('path', { d: 'M556 690V524Q558 506 582 506H998Q1022 506 1024 524V690', fill: 'none', stroke: '#000', 'stroke-opacity': 0.18, 'stroke-width': 3 }, g);
  card(box(516, 640, 548, 176, 22), '#CFC7BC', group(g, 'sheet'), { step: 16 });
  small(blob(690, 626, 104, 50), '#E4DDD2', group(g, 'pillow'));
  small(blob(904, 632, 96, 44), '#DAD2C6', group(g, 'pillow'));
  sleeper(g, 690, 650, 1.34);

  const blanket = group(g, 'blanket');
  card('M496 704C560 668 640 676 706 680C800 686 960 672 1084 704L1112 880H468Z', '#3C5468', blanket, { step: 14 });
  const fold = group(g, 'fold');
  small('M496 704C560 668 640 676 706 680C800 686 960 672 1084 704L1087 728C960 698 800 712 706 706C640 702 566 696 493 730Z', '#5F7B8F', fold);
  el('path', { d: 'M640 740C650 780 644 830 636 868M770 736C764 780 776 830 784 868', stroke: '#000', 'stroke-opacity': 0.13, 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }, g);
  // Where she sleeps.
  el('ellipse', { cx: 868, cy: 700, rx: 82, ry: 13, fill: '#16202A', opacity: 0, class: 'dent' }, g);

  const hers = group(g, 'hers');
  cat(group(hers, 'up'), 'mocha', 900, 712, 1.06);
  sleepingCat(group(hers, 'asleep'), 'mocha', 864, 708, 1.42);
  lyingCat(group(hers, 'awake'), 'mocha', 868, 708, 1.36);
  const pi = group(g, 'pis');
  cat(group(pi, 'up'), 'pi', 1000, 716, 1);
  sleepingCat(group(pi, 'asleep'), 'pi', 864, 708, 1.32);
}

/** Mocha: the balcony by day, and right beside him at night. */
export const mocha: SceneFactory = (stage, { half }) => {
  reseed(41);
  const loops: gsap.core.Animation[] = [];
  const all = (selector: string) => stage.querySelectorAll(selector);
  const zoom = Math.min(1, (half * 2) / 800);
  const place = `translate(800 900) scale(${zoom}) translate(-800 -900)`;
  const light = el('radialGradient', { id: 'lamp-light' }, el('defs', {}, stage));
  for (const [offset, alpha] of [[0, 0.75], [0.4, 0.3], [1, 0]]) el('stop', { offset, 'stop-color': '#F3B768', 'stop-opacity': alpha }, light);

  balcony(group(group(stage, 'ground', place), 'day'));
  bedroom(group(group(stage, 'ground', place), 'night'));

  gsap.set(all('.blossoms, .falling, .snow, .settled-snow, .rain'), { autoAlpha: 0 });
  gsap.set(all('.night'), { autoAlpha: 0 });
  gsap.set(all('.hers .up, .hers .asleep, .hers .awake, .pis .up, .pis .asleep'), { autoAlpha: 0 });
  gsap.set(all('.sleeper .eyes'), { opacity: 0 });

  const season = (tl: gsap.core.Timeline, at: number, sky: string, hills: string, leaves: string | null) => {
    tl.to(all('.sky'), { attr: { fill: sky }, duration: 1.5, ease: 'sine.inOut' }, at);
    recolor(tl, all('.hills'), hills, at, 1.5);
    if (leaves) recolor(tl, all('.leaves'), leaves, at, 1.5);
  };
  const show = (tl: gsap.core.Timeline, selector: string, at: number, duration = 1) =>
    tl.to(all(selector), { autoAlpha: 1, duration, ease: 'sine.inOut' }, at);
  const hide = (tl: gsap.core.Timeline, selector: string, at: number, duration = 1) =>
    tl.to(all(selector), { autoAlpha: 0, duration, ease: 'sine.inOut' }, at);
  /** The slow blink cats give the people they trust. */
  const slowBlink = (tl: gsap.core.Timeline, selector: string, at: number) =>
    tl.to(all(selector), { scaleY: 0.08, transformOrigin: '50% 50%', duration: 0.9, ease: 'sine.inOut' }, at)
      .to(all(selector), { scaleY: 1, duration: 1.1, ease: 'sine.inOut' }, at + 1.3);

  const acts: Act[] = [
    [/when it rains/i, (tl) => {
      season(tl, 0, '#46536F', '#2F3A56', null);
      show(tl, '.rain', 0.8, 1.6);
    }],
    [/first (cat|pet)/i, (tl) => {
      hide(tl, '.rain', 0, 2);
      season(tl, 0.4, '#6B7FA3', '#465781', null);
    }],
    [/changing season/i, (tl) => {
      // A whole life goes by out there. She doesn't move.
      hide(tl, '.moon', 0.4, 1.2);
      season(tl, 0.8, '#9DBDCB', '#6F93A0', '#8DAE74');
      show(tl, '.blossoms', 0.9, 1.3);
      hide(tl, '.blossoms', 3, 1.2);
      season(tl, 3, '#E7BE79', '#A98B62', '#55804F');
      season(tl, 5.3, '#C98257', '#8A5A4C', '#CB7A3B');
      show(tl, '.falling', 5.9, 0.6)
        .fromTo(all('.leaf'), { x: 0, y: -30, rotation: 0 }, {
          x: (i: number) => -40 - (i % 5) * 22, y: (i: number) => 260 + (i % 4) * 30, rotation: (i: number) => 120 + i * 31,
          transformOrigin: '50% 50%', duration: 2.8, stagger: 0.07, ease: 'sine.in',
        }, 5.9);
      hide(tl, '.falling', 8.2, 0.8);
      tl.to(all('.clump'), { scale: 0, transformOrigin: '50% 50%', duration: 1.6, stagger: 0.12, ease: 'sine.in' }, 6.7);
      season(tl, 8, '#A9B4C2', '#8894A6', null);
      show(tl, '.snow', 8.2, 1.2);
      show(tl, '.settled-snow', 8.8, 2);
    }],
    [/hard to explain/i, (tl) => {
      hide(tl, '.day', 0, 1.6);
      show(tl, '.night', 1.3, 1.8);
      // Up she comes, a turn, and down.
      tl.set(all('.hers .up'), { autoAlpha: 1 }, 3.4)
        .fromTo(all('.hers .up'), { x: 210, y: 150 }, { x: 60, y: 0, duration: 0.75, ease: 'power2.out' }, 3.4)
        .to(all('.hers .up'), { x: 0, duration: 1, ease: 'sine.inOut' }, 4.5);
      hide(tl, '.hers .up', 5.9, 0.7);
      show(tl, '.hers .asleep', 5.9, 0.7);
    }],
    [/she got me/i, (tl) => {
      hide(tl, '.hers .asleep', 0.8, 0.7);
      show(tl, '.hers .awake', 0.8, 0.7);
      tl.to(all('.sleeper .lids'), { opacity: 0, duration: 0.5 }, 2.6).to(all('.sleeper .eyes'), { opacity: 1, duration: 0.5 }, 2.6);
      slowBlink(tl, '.hers .awake .eyes', 3.2);
      slowBlink(tl, '.sleeper .eyes', 6);
    }],
    [/cherishing/i, (tl) => {
      // The lamp goes out. When there's light again, she isn't there.
      tl.to(all('.night'), { opacity: 0.12, duration: 1.6, ease: 'sine.inOut' }, 0.3)
        .to(all('.lamplight'), { opacity: 0, duration: 1.4 }, 0.3)
        .set(all('.hers'), { autoAlpha: 0 }, 2)
        .set(all('.dent'), { opacity: 0.35 }, 2)
        .set(all('.sleeper .mouth'), { attr: { d: 'M-6-9H6' } }, 2)
        .to(all('.night'), { opacity: 0.8, duration: 3, ease: 'sine.inOut' }, 2.6);
      recolor(tl, all('.lampshade'), '#8D8078', 0.3, 1.4);
    }],
    [/^$/, (tl) => {
      // Morning. Pi has been waiting for a turn.
      tl.to(all('.night'), { opacity: 1, duration: 3, ease: 'sine.inOut' }, 0.6);
      recolor(tl, all('.floor'), '#8E8780', 0.6, 3.4);
      recolor(tl, all('.blanket'), '#7C93A3', 0.6, 3.4);
      recolor(tl, all('.fold'), '#9BB0BD', 0.6, 3.4);
      tl.set(all('.pis .up'), { autoAlpha: 1 }, 3.8)
        .fromTo(all('.pis .up'), { x: 150, y: 150 }, { x: 0, y: 0, duration: 0.8, ease: 'power2.out' }, 3.8)
        .to(all('.pis .up'), { x: -96, duration: 2.2, ease: 'sine.inOut' }, 5.6);
      hide(tl, '.pis .up', 8.4, 0.9);
      show(tl, '.pis .asleep', 8.4, 0.9);
      hide(tl, '.dent', 8.4, 0.9)
        .set(all('.sleeper .mouth'), { attr: { d: 'M-9-10Q0-2 9-10' } }, 10)
        .to(all('.sleeper .eyes'), { opacity: 0, duration: 0.6 }, 10)
        .to(all('.sleeper .lids'), { opacity: 1, duration: 0.6 }, 10);
    }],
  ];

  return direct(stage, {
    loops,
    acts,
    idle: () => {
      loops.push(gsap.to(all('.drops'), { y: 540, duration: 0.85, repeat: -1, ease: 'none' }));
      loops.push(gsap.to(all('.snow'), { y: 460, duration: 9, repeat: -1, ease: 'none' }));
      loops.push(gsap.to(all('.day .tail'), { rotation: -8, svgOrigin: '24 -12', duration: 2.6, repeat: -1, yoyo: true, stagger: 0.9, ease: 'sine.inOut' }));
      loops.push(gsap.to(all('.asleep .cat'), { scaleY: 1.025, transformOrigin: '50% 100%', duration: 2.1, repeat: -1, yoyo: true, ease: 'sine.inOut' }));
    },
    arrive: () =>
      gsap.timeline({ delay: calm() ? 0 : 2.4 }).from(all('.day'), { autoAlpha: 0, duration: 2.4, ease: 'sine.inOut' }, 0),
    exit: () => gsap.timeline().to(all('.day, .night'), { autoAlpha: 0, duration: 2, ease: 'sine.inOut' }),
  });
};
