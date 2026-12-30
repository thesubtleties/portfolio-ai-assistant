import { attachGestures } from './gestures';
import { createNavigator } from './navigator';
import { createStage } from './stage';

declare global {
  interface Window {
    storyReady?: boolean;
  }
}

const root = document.querySelector<HTMLElement>('[data-story]');

// If this loaded so late that the page fell back to plain text, leave it alone:
// someone may already be reading.
if (root && document.documentElement.classList.contains('playing')) {
  window.scrollTo(0, 0);

  const stage = createStage(root, {
    reduced: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  });

  // /2026#mocha-1 starts there, which makes tuning one part easier.
  const start = Math.max(0, stage.ids.indexOf(location.hash.slice(1)));

  const previous = root.querySelector('[data-previous]');
  const next = root.querySelector('[data-next]');

  const nav = createNavigator({
    count: stage.ids.length,
    start,
    onShow: (index, written) => {
      stage.show(index, written, () => nav.settled(index));
      previous?.setAttribute('aria-disabled', String(index === 0));
      next?.setAttribute('aria-disabled', String(index === stage.ids.length - 1));
    },
    onFinish: () => stage.finish(),
  });

  nav.begin();
  attachGestures(window, nav);
  root.querySelector('[data-begin]')?.addEventListener('click', () => nav.jump(1));
  previous?.addEventListener('click', () => nav.prev());
  next?.addEventListener('click', () => nav.next());

  // Last, so an error above still falls back to plain text.
  window.storyReady = true;
}
