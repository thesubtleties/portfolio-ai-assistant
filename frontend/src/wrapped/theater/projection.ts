import { cat } from './cats';
import { circle, group } from './paper';
import { passenger } from './people';
import { bar, small } from './props';

/** The two of them, larger than life. The whole backdrop is one big screen. */
export function projection(parent: Element) {
  const g = group(parent, 'projection');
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
