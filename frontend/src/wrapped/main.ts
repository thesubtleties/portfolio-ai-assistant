import { attachGestures } from './gestures';
import { createNavigator } from './navigator';
import { createStage } from './stage';

declare global {
  interface Window {
    storyReady?: boolean;
  }
}

const root = document.querySelector<HTMLElement>('[data-story]');

if (root) {
  // The page may have fallen back to plain text while this was loading.
  document.documentElement.classList.add('playing');
  window.storyReady = true;
  window.scrollTo(0, 0);

  const stage = createStage(root, {
    reduced: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  });

  // /2026#mocha-1 starts there, which makes tuning one part easier.
  const start = Math.max(0, stage.ids.indexOf(location.hash.slice(1)));

  const nav = createNavigator({
    count: stage.ids.length,
    start,
    onShow: (index, written) => stage.show(index, written, () => nav.settled(index)),
    onFinish: () => stage.finish(),
  });

  nav.begin();
  attachGestures(window, nav);
  root.querySelector('[data-begin]')?.addEventListener('click', () => nav.jump(1));
}
