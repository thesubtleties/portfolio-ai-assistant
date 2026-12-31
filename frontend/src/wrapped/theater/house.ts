import { gsap } from 'gsap';
import { cat, catHead, CATS, sleepingCat, type CatName } from './cats';
import { calm, direct, sway, type Act } from './direct';
import { between, circle, el, group, hang, mix, random, reseed, star } from './paper';
import { atLaptop, seated } from './people';
import { bar, blob, box, card, small } from './props';
import type { SceneFactory } from './scene';

const WALL = '#A39684';
const TRIM = '#C6BBA8';
const ROOF = '#525966';
const GLOW = '#F3C277';
const DARK = '#232A36';

/** Gunmetal spokes over a red caliper. The caliper stays put while the wheel turns. */
function sportWheel(parent: Element, x: number, y: number, r: number): void {
  const g = group(parent, '', `translate(${x} ${y})`);
  el('path', { d: circle(0, 0, r * 1.12), fill: '#15161A' }, g);
  el('path', { d: circle(0, 0, r * 0.6), fill: '#33353C' }, g);
  small(bar([r * 0.42, -r * 0.18], [r * 0.4, r * 0.26], r * 0.24), '#C2332E', g);
  const turning = group(g, 'wheel');
  el('path', { d: circle(0, 0, r) + circle(0, 0, r * 0.7), 'fill-rule': 'evenodd', fill: '#1B1C21' }, turning);
  el('path', { d: circle(0, 0, r * 0.7), fill: 'none', stroke: '#5C6069', 'stroke-width': r * 0.08 }, turning);
  const spokes = Array.from({ length: 5 }, (_, i) => {
    const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
    return [-0.16, 0.16].map((lean) =>
      `M${Math.cos(angle) * r * 0.14} ${Math.sin(angle) * r * 0.14}L${Math.cos(angle + lean) * r * 0.68} ${Math.sin(angle + lean) * r * 0.68}`
    ).join('');
  });
  el('path', { d: spokes.join(''), stroke: '#646872', 'stroke-width': r * 0.1, 'stroke-linecap': 'round' }, turning);
  el('path', { d: circle(0, 0, r * 0.16), fill: '#646872' }, turning);
}

/** White 1LE, facing right: black hood, little black wing, gunmetal wheels. */
function camaro(g: Element): void {
  const black = '#1B1C20';
  const line = { fill: 'none', stroke: '#B9B8B2', 'stroke-width': 1.5 };
  small(
    'M-184-24L-186-40L-185-62C-183-70-178-76-172-82L-141-85C-122-92-108-97-92-100C-70-105-50-106-29-106C-8-107 8-105 20-101' +
    'L68-78C98-79 128-76 148-70C160-67 170-62 177-57L180-46L177-28L182-19L150-14H-79L-144-18Z',
    '#F3F2EE', g
  );
  small('M72-79C100-80 128-77 147-71C158-68 166-65 172-61C150-68 120-73 74-75Z', black, g); // the hood
  small('M17-101L24-100L70-78L57-78Z', '#46545C', g); // the windshield
  small('M-85-90L-75-96C-58-100-38-101-20-101C-8-101 4-99 11-96L48-78L-48-80L-65-84Z', '#262A31', g);
  el('path', { d: 'M-50-100L-48-80', stroke: '#F3F2EE', 'stroke-width': 2.4 }, g);
  small('M27-86C32-89 38-86 40-81L44-75L34-77C28-79 26-82 27-86Z', black, g); // the mirror
  el('path', { d: 'M-49-80C-60-66-61-48-54-31C-50-24-42-20-34-20L57-17C59-34 60-52 52-77M-46-68H-29M-138-60C-126-52-112-46-100-40', ...line }, g);
  small('M-182-90L-165-86L-160-81L-176-79Z', black, g); // the wing
  small('M-181-77L-166-75L-171-67L-182-67Z', '#7E2A2A', g);
  small('M-186-38L-160-27L-144-18L-181-24Z', black, g);
  small('M156-60L176-56L174-49L165-52Z', '#F7E3B4', g);
  small('M168-49L180-45L177-28L164-30Z', black, g);
  small('M148-18L186-17L188-14L150-11Z', black, g); // the splitter
  small('M-143-46L-137-46L-144-34L-149-34Z', '#A93A34', g);
  small('M150-42L155-41L156-31L152-30Z', '#D8893A', g);
  sportWheel(g, -112, -28, 28);
  sportWheel(g, 118, -28, 28);
}

function palm(parent: Element, x: number, y: number, height: number): void {
  const g = group(parent, '', `translate(${x} ${y})`);
  small(`M-8 0L-6 ${-height}H6L8 0Z`, '#5B4A42', g);
  const crown = group(g, 'windy', `translate(0 ${-height})`);
  const fronds = group(crown, 'blow');
  for (const angle of [-165, -140, -112, -90, -68, -40, -15, 12, 168]) {
    small('M0-5C26-20 58-18 80 4C56-4 26 2 0 6Z', angle % 2 ? '#4B6A4C' : '#3F5B45', group(fronds, '', `rotate(${angle})`));
  }
}

function pine(parent: Element, x: number, y: number, scale: number): void {
  const g = group(parent, '', `translate(${x} ${y}) scale(${scale})`);
  small('M-11 0L-5-250L6-250L13 0Z', '#5F4A3F', g);
  const top = group(group(g, 'windy'), 'blow');
  for (const [cx, cy, rx, ry, color] of [
    [-46, -170, 44, 26, '#37503F'], [48, -192, 48, 28, '#3D5946'], [-32, -226, 58, 32, '#3D5946'],
    [30, -258, 52, 32, '#456550'], [-6, -292, 40, 28, '#4C6E57'],
  ] as const) small(blob(cx, cy, rx, ry), color, top);
}

/** The big feathery tree out front. */
function mesquite(parent: Element, x: number, y: number): void {
  const g = group(parent, '', `translate(${x} ${y})`);
  small('M-9 0C-6-30-20-54-46-86L-36-90C-16-68-4-56 0-46C6-66 22-84 44-100L52-93C30-74 14-50 11 0Z', '#5F4A3F', g);
  const leaves = group(group(g, 'windy'), 'blow');
  for (const [cx, cy, rx, ry, color] of [
    [-66, -104, 54, 36, '#61784C'], [62, -112, 60, 38, '#61784C'], [-30, -144, 62, 40, '#6F8956'],
    [40, -156, 56, 38, '#6F8956'], [2, -186, 46, 30, '#7E9A62'], [0, -112, 50, 30, '#6F8956'],
  ] as const) small(blob(cx, cy, rx, ry), color, leaves);
}

const shingles = (x: number, right: number, y: number, rows: number, slope: number) =>
  Array.from({ length: rows }, (_, i) => `M${x - i * slope} ${y + i * 17}H${right + i * slope}`).join('');

/** Mom and Dick's, from the street. */
function houseFront(g: Element): void {
  palm(g, 958, 610, 150);
  pine(g, 470, 640, 0.86);
  card(box(420, 588, 720, 174), WALL, g, { step: 18, wobble: 0.6 });
  small(box(716, 604, 104, 158), '#4A4A50', g); // the porch
  small(box(762, 640, 44, 122), '#7A5648', g);
  el('path', { d: circle(798, 704, 3), fill: GLOW }, g);
  small(box(726, 716, 26, 6), '#2A2D35', g);
  small('M728 690H734V758H728ZM746 690H752V758H746ZM728 690H752V700H728Z', '#2A2D35', g);

  card('M590 594L640 500H1010L1075 594Z', ROOF, g, { step: 16, wobble: 0.6 });
  small(box(806, 480, 46, 26), '#8A919B', g);
  el('path', { d: shingles(634, 1016, 520, 4, 9), stroke: '#000', 'stroke-opacity': 0.14, 'stroke-width': 2 }, g);
  for (const [left, peak, flat, right] of [[392, 552, 590, 736], [812, 978, 1004, 1166]]) {
    card(`M${left} 600L${peak} 492H${flat}L${right} 600Z`, mix(ROOF, '#ffffff', 0.05), g, { step: 16, wobble: 0.6 });
    el('path', { d: shingles(peak - 28, flat + 28, 514, 5, 25), stroke: '#000', 'stroke-opacity': 0.13, 'stroke-width': 2 }, g);
    small(box(left, 598, right - left, 9), TRIM, g);
  }

  small(box(462, 632, 206, 130), '#B4A793', g); // the garage
  el('path', { d: 'M462 664H668M462 697H668M462 730H668M514 632V762M565 632V762M616 632V762', stroke: '#000', 'stroke-opacity': 0.13, 'stroke-width': 2 }, g);
  el('path', { d: 'M452 618Q478 640 504 618T556 618T608 618T660 618T684 620', fill: 'none', stroke: '#3A3F4A', 'stroke-width': 1.6 }, g);
  const bulbs = group(g, 'bulbs');
  for (let i = 0; i < 19; i++) el('circle', { cx: 455 + i * 12.6, cy: 620 + Math.abs(Math.sin((i * Math.PI) / 4.1)) * 9, r: 3, fill: '#FFDFA0' }, bulbs);

  // The front window, where the cats keep watch.
  small(box(846, 636, 148, 72), TRIM, g);
  el('path', { d: box(853, 643, 134, 58), fill: '#5F5142' }, g);
  el('path', { d: box(853, 643, 134, 58), fill: GLOW, 'fill-opacity': 0.5 }, g);
  const id = 'front-window';
  el('path', { d: box(853, 600, 134, 101) }, el('clipPath', { id }, g));
  const watchers = el('g', { 'clip-path': `url(#${id})` }, g);
  (Object.keys(CATS) as CatName[]).forEach((name, i) => catHead(watchers, name, 868 + i * 26, 701, 0.44));
  small(box(840, 701, 160, 9), TRIM, g);

  // Your window.
  small(box(1030, 636, 82, 72), TRIM, g);
  el('path', { d: box(1037, 643, 68, 58), fill: DARK }, g);
  const mine = group(g, 'my-light');
  el('path', { d: box(1037, 643, 68, 58), fill: GLOW }, mine);
  atLaptop(mine, 1071, 701, 0.5);
  small(box(1024, 701, 94, 9), TRIM, g);

  mesquite(g, 1246, 768);
  for (const [x, h] of [[-26, 40], [-14, 54], [0, 60], [13, 52], [25, 38]]) small(`M${704 + x * 0.4} 782L${704 + x * 1.5} ${782 - h}L${712 + x * 0.4} 782Z`, '#B58F4C', g);
  small('M556 790L551 736H590L586 790Z', '#4A5A50', g);
  small(box(548, 728, 46, 9, 4), '#54665B', g);
  small('M620 790L614 732H652L648 790Z', '#3F63A8', g);
  small('M610 734L616 724H654L656 734Z', '#4A72BD', g);
}

/** Out back: covered patio, pool, and everybody's cats. */
function backyard(g: Element): void {
  pine(g, 838, 700, 1.02);
  palm(g, 1120, 690, 128);
  card(box(-700, 646, 3000, 120), '#B9B4A8', g, { step: 30, wobble: 0.8 }); // the block wall
  card('M-700 752H2300V980H-700Z', '#A79A87', g, { step: 40 });
  small('M900 742C930 718 990 726 1010 742C1050 716 1130 720 1150 746V756H900Z', '#4E6A4B', g);
  for (const [x, y] of [[930, 734], [968, 728], [1064, 728], [1096, 726], [1126, 736], [1010, 738]]) small(circle(x, y, 5), '#C4553F', g);
  small('M846 756L840 724H878L872 756Z', '#8C9096', g);
  for (const [x, y] of [[844, 718], [858, 711], [873, 718], [850, 724], [868, 724]]) small(circle(x, y, 8), '#CF6A92', g);
  card('M782 846C766 806 838 790 906 796C968 800 984 782 1060 784C1150 788 1212 818 1184 852C1156 884 818 890 782 846Z', '#C9BFAE', g, { step: 14 });
  card('M800 844C790 814 846 802 908 808C972 812 992 794 1060 796C1136 800 1188 822 1166 848C1140 872 834 876 800 844Z', '#2F6E78', g, { step: 14 });
  el('path', { d: 'M850 832Q880 826 910 832M990 822Q1024 816 1058 822M930 852Q970 846 1010 852M1070 846Q1096 841 1122 846', stroke: '#8FC3C4', 'stroke-opacity': 0.55, 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round', class: 'ripples' }, g);

  card(box(380, 566, 128, 204), WALL, g, { step: 18, wobble: 0.6 });
  small(box(404, 622, 84, 74), TRIM, g);
  el('path', { d: box(411, 629, 70, 60), fill: DARK }, g);
  const mine = group(g, 'my-light');
  el('path', { d: box(411, 629, 70, 60), fill: GLOW }, mine);
  atLaptop(mine, 446, 689, 0.52);
  small(box(398, 689, 96, 9), TRIM, g);
  small(box(508, 576, 252, 186), '#6E665C', g); // the shade under the roof
  small(box(384, 758, 390, 18), '#94877A', g);
  small(box(526, 588, 15, 172), '#8C7B69', g);
  card('M352 582L372 540H792L806 582Z', ROOF, g, { step: 16, wobble: 0.6 });
  small(box(352, 578, 454, 14), '#8C7B69', g);
  ([['bizzy', 566, 0.62], ['mocha', 620, 0.6], ['pi', 664, 0.58], ['maggie', 706, 0.62], ['baby', 750, 0.6]] as const)
    .forEach(([name, x, s], i) => cat(g, name, x, 768, s, i % 2 === 1));
  small(box(768, 588, 15, 176), '#8C7B69', g);
}

function recliner(parent: Element, x: number, y: number): void {
  const g = group(parent, '', `translate(${x} ${y})`);
  small('M-54-16C-62-70-60-138-36-150C-14-158 14-154 24-146C36-120 34-60 34-20Z', '#6E5244', g);
  small('M-46-20C-44-66 38-68 52-54C58-40 56-18 54-6H-46Z', '#7E6050', g);
  small(box(-62, -72, 26, 70, 11), '#5F463A', g);
  small(box(38, -72, 26, 70, 11), '#5F463A', g);
  small(box(-52, -10, 106, 12, 4), '#4B372E', g);
}

/** The old computer. It comes back later, on the hill. */
export function computer(parent: Element): void {
  small(bar([-120, 0], [120, 0], 13), '#7B5A48', parent);
  small(bar([-96, 4], [-104, 92], 10), '#6A4B3C', parent);
  small(bar([96, 4], [104, 92], 10), '#6A4B3C', parent);
  small(box(-82, -40, 148, 33, 5), '#D8C9AE', parent);
  el('path', { d: 'M18-26H54M18-20H54', stroke: '#8E7F68', 'stroke-width': 3 }, parent);
  small(box(-72, -146, 128, 104, 12), '#E4D6BC', parent);
  el('path', { d: box(-58, -133, 100, 74, 12), fill: '#22303A' }, parent);
  el('path', { d: box(-58, -133, 100, 74, 12), fill: '#F3B768', opacity: 0.12, class: 'glow' }, parent);
  el('path', { d: 'M-46-116L-38-109L-46-102', stroke: '#FFD48A', 'stroke-width': 4, fill: 'none' }, parent);
  el('path', { d: box(-32, -116, 10, 15), fill: '#FFD48A', class: 'cursor' }, parent);
  small(bar([76, -12], [104, -12], 9), '#D8C9AE', parent);
}

const stool = (parent: Element, x: number, floor: number, seat: number) => {
  small(bar([x - 12, seat + 4], [x - 20, floor], 7), '#3A2E2B', parent);
  small(bar([x + 12, seat + 4], [x + 20, floor], 7), '#3A2E2B', parent);
  small(bar([x - 16, seat + 50], [x + 16, seat + 50], 5), '#3A2E2B', parent);
  small(bar([x - 24, seat + 2], [x + 24, seat + 2], 13), '#54423B', parent);
};

/** Dinner, every night. The roof is hung separately, so it can be lowered on. */
function diningRoom(g: Element): void {
  const floor = 812;
  card(box(418, 474, 764, 352), '#B98359', g, { step: 24, wobble: 0.7 });
  card(box(396, floor - 6, 808, 100), '#7D5842', g, { step: 24, wobble: 0.7 });
  small(box(456, 520, 74, 84), '#E8D9BF', g); // a picture of the yard
  el('path', { d: box(463, 527, 60, 70), fill: '#7FA0A6' }, g);
  el('path', { d: 'M463 597V580Q490 564 523 578V597Z', fill: '#61784C' }, g);
  // Two lamps, kept to the sides so nobody ends up with a halo.
  for (const x of [724, 876]) {
    el('path', { d: blob(x, 560, 62, 48), fill: '#FFDFA0', opacity: 0.2, class: 'lamp' }, g);
    small(bar([x, 474], [x, 512], 3), '#3A2E2B', g);
    small(`M${x - 23} 534C${x - 21} 516 ${x - 10} 510 ${x} 510S${x + 21} 516 ${x + 23} 534Z`, '#3A2E2B', g);
    small(circle(x, 537, 7), '#FFE9B0', g);
  }

  computer(group(g, '', `translate(500 ${floor - 62}) scale(.62)`));
  cat(g, 'maggie', 490, floor - 152, 0.44);
  recliner(g, 1112, floor + 6);
  sleepingCat(g, 'baby', 1112, floor - 52, 0.56);

  stool(g, 800, floor - 4, 702);
  seated(g, 'dick', 800, 700, 0);
  stool(g, 652, floor + 8, 706);
  seated(g, 'mom', 652, 704, 1);
  stool(g, 948, floor + 8, 706);
  seated(g, 'steven', 948, 704, -1);

  small(bar([800, 672], [800, 806], 11), '#2B2A2F', g); // the marble table
  small('M752 822C762 806 838 806 848 822Z', '#2B2A2F', g);
  small('M676 664C676 650 924 650 924 664C924 680 676 680 676 664Z', '#3B3C44', g);
  el('path', { d: 'M700 663Q734 657 760 664T820 661M842 667Q870 660 902 665', stroke: '#8E9099', 'stroke-opacity': 0.6, 'stroke-width': 2, fill: 'none' }, g);
  for (const x of [718, 800, 882]) {
    small(`M${x - 24} 657C${x - 20} 666 ${x + 20} 666 ${x + 24} 657Z`, '#F1EBDD', g);
    small(blob(x - 5, 654, 9, 5), '#B5673A', g);
    small(blob(x + 9, 655, 7, 4), '#6E9A4B', g);
  }
  // The fourth seat.
  stool(g, 868, floor + 22, 736);
  cat(g, 'mocha', 868, 734, 0.62);
  cat(g, 'bizzy', 716, floor + 18, 0.6);
  cat(g, 'pi', 984, floor + 20, 0.58, true);
}

/** The front edge of a dust storm. It rolls in from the right. */
const dustWall = (bulge: number) => {
  let d = 'M0 1000';
  for (let y = 1000; y > -900; y -= 190) d += `C${-bulge * between(0.7, 1.3)} ${y - 20} ${-bulge * between(0.7, 1.3)} ${y - 170} ${between(-14, 14)} ${y - 190}`;
  return `${d}L2900-900V1000Z`;
};

export const house: SceneFactory = (stage, { half }) => {
  reseed(21);
  const loops: gsap.core.Animation[] = [];
  const all = (selector: string) => stage.querySelectorAll(selector);
  // Narrow screens see the whole thing from further back.
  const zoom = Math.min(1, (half * 2) / 800);
  const place = `translate(800 900) scale(${zoom}) translate(-800 -900)`;
  const ground = (className: string) => group(group(stage, 'ground', place), className);
  const hung = (className: string, side: number, y: number) => {
    const { drop, piece } = hang(stage, 800 + side * half, y);
    drop.classList.add(className);
    return piece;
  };

  const day = el('rect', { x: -400, y: -900, width: 2400, height: 2400, fill: '#7F9DB6', opacity: 0 }, stage);
  small(circle(0, 0, 46), '#F1E6CE', hung('moon', 0.52, 330));
  const sun = hung('sun', -0.46, 340);
  card(circle(0, 0, 74), '#D98C4A', sun);
  card(circle(0, 0, 50), '#F6CB74', sun);
  for (const [side, y, size] of [[-0.86, 300, 11], [-0.62, 390, 8], [-0.3, 330, 12], [-0.08, 400, 7], [0.2, 345, 9], [0.3, 420, 8], [0.76, 440, 12], [0.88, 385, 9]]) {
    small(star(size * 1.3, 0.4, 4), '#F6E7C4', hung('star', side, y));
  }

  const dust = group(stage, 'ground');
  const farDust = group(dust, 'dust');
  for (const [x, bulge, color] of [[0, 190, '#A86150'], [130, 160, '#9C5748'], [300, 140, '#8F4E42']] as const) {
    card(dustWall(bulge), color, group(farDust, '', `translate(${x} 0)`), { step: 24, shadowSize: 1.2 });
  }

  const hills = ground('mountains');
  card('M-900 960V700L-560 640L-300 676L-40 610L150 650L330 588L440 624L620 566L760 622L900 590L1040 640L1240 580L1420 640L1700 606L1960 660L2500 630V960Z', '#33435A', hills, { step: 22, wobble: 1.4 });
  const street = ground('street');
  card('M-900 764H2500V980H-900Z', '#6C6A68', street, { step: 40 });
  for (let i = 0; i < 60; i++) el('circle', { cx: between(100, 1500), cy: between(772, 800), r: between(1, 2.6), fill: random() > 0.5 ? '#8A8781' : '#57565A' }, street);
  card('M-900 806H2500V990H-900Z', '#2A3140', street, { step: 40 });

  houseFront(ground('home'));
  const lamp = ground('streetlight');
  small(bar([452, 806], [452, 566], 9), '#1E242F', lamp);
  small(bar([452, 568], [520, 556], 8), '#1E242F', lamp);
  small('M506 552H552L546 566H510Z', '#1E242F', lamp);
  el('path', { d: 'M514 568H544L720 846H400Z', fill: '#FFE2A6', opacity: 0.26, class: 'beam' }, lamp);
  camaro(group(group(ground('car'), '', 'translate(640 848)'), ''));
  backyard(ground('yard'));

  const haze = el('rect', { x: -400, y: -900, width: 2400, height: 2400, fill: '#A65D4B', opacity: 0, class: 'haze' }, stage);
  const rain = group(group(stage, 'rain', 'rotate(14 800 450)'), 'falling');
  for (let i = 0; i < 90; i++) {
    const x = between(-100, 1700);
    const y = between(-1000, 0);
    const length = between(22, 46);
    for (const repeat of [0, 1000]) el('path', { d: `M${x} ${y + repeat}V${y + repeat + length}`, stroke: '#F0DCCB', 'stroke-width': 2.6, 'stroke-opacity': 0.6, 'stroke-linecap': 'round' }, rain);
  }
  const gloom = el('rect', { x: -400, y: -900, width: 2400, height: 2400, fill: '#10141E', opacity: 0 }, stage);

  diningRoom(ground('room'));
  const roof = hang(stage, 800, 900 - 424 * zoom, [[-250 * zoom, -60 * zoom], [250 * zoom, -60 * zoom]]);
  roof.drop.classList.add('roof');
  card('M-424 10L-300-84H300L424 10Z', ROOF, group(roof.piece, '', `scale(${zoom})`), { step: 18, wobble: 0.6 });

  gsap.set(all('.sway > path:first-child, .roof .sway > path:nth-child(2)'), { opacity: 0.5 }); // the strings
  gsap.set(all('.car'), { x: -1500 });
  gsap.set(all('.home, .yard, .room'), { x: 2300 });
  gsap.set(all('.sun, .star, .roof'), { y: -1300 });
  gsap.set(farDust, { x: 1800 });
  gsap.set(all('.my-light'), { opacity: 0 });
  gsap.set(all('.home .cat-head'), { y: 74 });
  gsap.set(rain, { autoAlpha: 0 });

  const lightsOn = (tl: gsap.core.Timeline, at: number) =>
    tl.to(all('.my-light'), { opacity: 1, duration: 0.5, ease: 'steps(4)' }, at);

  const acts: Act[] = [
    [/make a change/i, (tl) => {
      tl.to(all('.car'), { x: 0, duration: 2.6, ease: 'power2.out' }, 0.4)
        .to(all('.car .wheel'), { rotation: 1400, transformOrigin: '50% 50%', duration: 2.6, ease: 'power2.out' }, 0.4);
    }],
    [/sold my car/i, (tl) => {
      tl.to(all('.car'), { x: 1900, duration: 2.6, ease: 'power2.in' }, 1)
        .to(all('.car .wheel'), { rotation: 3000, transformOrigin: '50% 50%', duration: 2.6, ease: 'power2.in' }, 1);
    }],
    [/moved in/i, (tl) => {
      tl.to(all('.home'), { x: 0, duration: 2, ease: 'power3.out' }, 0.4)
        .to(all('.beam'), { opacity: 0.1, duration: 1 }, 1)
        .to(all('.home .cat-head'), { y: 0, duration: 0.55, stagger: 0.34, ease: 'back.out(2)' }, 2.5);
    }],
    [/10 hours/i, (tl) => {
      lightsOn(tl, 0.5);
      // Days go by. The light never goes off.
      for (let i = 0; i < 3; i++) {
        const at = 1.5 + i * 1.7;
        tl.to(all('.moon'), { y: -1300, duration: 0.8, ease: 'power2.in' }, at)
          .to(all('.sun'), { y: 0, duration: 0.85, ease: 'power2.out' }, at + 0.25)
          .to(day, { opacity: 0.4, duration: 0.7 }, at + 0.2)
          .to(all('.sun'), { y: -1300, duration: 0.8, ease: 'power2.in' }, at + 1)
          .to(all('.moon'), { y: 0, duration: 0.85, ease: 'power2.out' }, at + 1.2)
          .to(day, { opacity: 0, duration: 0.7 }, at + 1.1);
      }
    }],
    [/confused, worried/i, (tl, finished) => {
      tl.to(all('.home, .streetlight'), { x: -2300, duration: 1.7, ease: 'power2.inOut' }, 0)
        .to(street, { y: 260, duration: 1.2, ease: 'power2.in' }, 0.3)
        .to(all('.yard'), { x: 0, duration: 1.7, ease: 'power2.inOut' }, 0.15)
        // The wall comes slowly, and then it's all there is.
        .to(farDust, { x: -520, duration: 6.5, ease: 'power1.in' }, 1.7)
        .to(haze, { opacity: 0.46, duration: 2.2, ease: 'sine.in' }, 5.6)
        .to(rain, { autoAlpha: 1, duration: 1.2 }, 7);
      if (calm()) return;
      loops.push(gsap.to(rain, { y: 1000, duration: 0.95, repeat: -1, ease: 'none' }));
      loops.push(gsap.fromTo(all('.yard .blow'), { rotation: -2 }, {
        rotation: -9, transformOrigin: '50% 100%', duration: 0.42, repeat: -1, yoyo: true, ease: 'sine.inOut', stagger: 0.09, delay: finished ? 0 : 6,
      }));
    }],
    [/real adversity/i, (tl) => {
      tl.to(rain, { opacity: 0.3, duration: 3 }, 0.5);
    }],
    [/not anymore/i, (tl) => {
      tl.to(rain, { autoAlpha: 0, duration: 1.4 }, 0)
        .to(all('.my-light'), { opacity: 0, duration: 0.12 }, 1.5)
        .to(gloom, { opacity: 0.42, duration: 2.2, ease: 'sine.inOut' }, 1.5)
        .add(() => loops.filter((loop) => loop !== undefined && loop.repeat() === -1 && !swaying.has(loop)).forEach((loop) => loop.pause()), 1.4);
    }],
    [/ever happen to me/i, (tl) => {
      tl.to(gloom, { opacity: 0, duration: 2 }, 0)
        .to(haze, { opacity: 0, duration: 2 }, 0.2)
        .to(farDust, { x: -4200, duration: 3, ease: 'power2.in' }, 0.2);
      lightsOn(tl, 2.2);
    }],
    [/new career/i, (tl) => {
      tl.to(all('.star'), { y: 0, duration: 1.8, stagger: 0.14, ease: 'back.out(.9)' }, 0.3);
    }],
    [/every day/i, (tl) => {
      tl.to(all('.yard'), { x: -2300, duration: 1.6, ease: 'power2.inOut' }, 0)
        .to(all('.room'), { x: 0, duration: 1.8, ease: 'power3.out' }, 0.7)
        .to(all('.roof'), { y: 0, duration: 1.6, ease: 'back.out(.7)' }, 1.7)
        .fromTo(all('.lamp'), { opacity: 0 }, { opacity: 0.34, duration: 1.4 }, 2.9);
    }],
  ];

  const swaying = new Set<gsap.core.Animation>();
  const idle = () => {
    sway(stage, loops, 0.7);
    loops.push(gsap.to(all('.bulbs circle'), { opacity: 0.45, duration: 0.9, repeat: -1, yoyo: true, stagger: { each: 0.21 }, ease: 'sine.inOut' }));
    loops.push(gsap.to(all('.cursor'), { opacity: 0, duration: 0.01, repeat: -1, yoyo: true, repeatDelay: 0.62 }));
    loops.push(gsap.to(all('.cat .tail'), { rotation: -7, svgOrigin: '26 -10', duration: 1.5, repeat: -1, yoyo: true, stagger: 0.35, ease: 'sine.inOut' }));
    loops.forEach((loop) => swaying.add(loop));
  };

  const arrive = () => {
    gsap.set(all('.beam'), { opacity: 0 });
    return gsap.timeline({ delay: 1.1 })
      .from(all('.moon'), { y: -1300, duration: 1.8, ease: 'power3.out' }, 0)
      .from(hills, { y: 420, duration: 1.4, ease: 'power3.out' }, 0.1)
      .from(street, { y: 300, duration: 1.1, ease: 'power3.out' }, 0.4)
      .from(lamp, { y: 420, duration: 1, ease: 'back.out(1.1)' }, 0.8)
      .to(all('.beam'), { keyframes: { opacity: [0, 0.3, 0.05, 0.32, 0.26] }, duration: 0.7 }, 2.1);
  };

  return direct(stage, {
    loops,
    arrive,
    idle,
    acts,
  });
};

