import { cat } from './cats';
import { circle, el, group } from './paper';
import { passenger } from './people';
import { bar, small } from './props';

/** The two of them, larger than life, projected on the backdrop behind everyone. */
export function projection(parent: Element) {
  const g = group(parent, 'projection');
  // The light on the cloth, with a soft edge.
  for (let i = 0; i < 9; i++) {
    const grow = 150 - i * 17;
    el('rect', { x: 470 - grow, y: 262 - grow * 0.42, width: 720 + grow * 2, height: 520 + grow * 0.42, rx: 60 + grow * 0.5, fill: '#D3DCF2', opacity: 0.13, class: 'throw' }, g);
  }

  const dick = group(group(g, '', 'translate(676 432) scale(2.45)'), 'big him');
  const arms = [-1, 1].map((side) => {
    const arm = group(group(dick, '', `translate(${side * 27} 24)`), 'arm');
    small(bar([0, 0], [side * 5, 52], 15), '#9C3639', arm);
    small(circle(side * 5, 58, 8), '#E0A78B', arm);
    return arm;
  });
  passenger(dick, 'dick', 0, 0, 1);
  small('M-30 68H30V150H-30Z', '#8E2F33', dick);

  const mocha = group(group(g, '', 'translate(1010 520)'), 'big her');
  cat(mocha, 'mocha', 0, 0, 2.25);
  return { g, dick, arms, mocha };
}
