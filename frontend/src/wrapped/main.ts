import { createAudio } from './audio';
import { attachGestures } from './gestures';
import { createNavigator } from './navigator';
import { createPlayer } from './player';
import { songs } from './songs';
import { createStage } from './stage';
import { cutSigns } from './theater/signs';
import { createTheater, type Theater } from './theater/theater';

declare global {
  interface Window {
    storyReady?: boolean;
  }
}

const root = document.querySelector<HTMLElement>('[data-story]');

// If this loaded so late that the page fell back to plain text, only take over
// when nobody has started scrolling through it yet.
const page = document.documentElement;
if (root && (page.classList.contains('playing') || window.scrollY < 40)) {
  page.classList.add('playing');
  window.scrollTo(0, 0);

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stage = createStage(root, { reduced });
  let theater: Theater | null = null;
  try {
    theater = createTheater(root, { reduced });
    cutSigns(root);
  } catch (error) {
    console.error(error); // the words and music still work without the art
  }

  // /2026#mocha-1 starts there, which makes tuning one part easier.
  const start = Math.max(0, stage.ids.indexOf(location.hash.slice(1)));

  const previous = root.querySelector('[data-previous]');
  const next = root.querySelector('[data-next]');

  const audio = createAudio();
  const player = createPlayer(songs, audio.createTrack);
  const playlist = [...root.querySelectorAll<HTMLElement>('.moment')].map(
    (moment) => moment.dataset.song ?? null
  );
  const soundButton = root.querySelector('[data-sound]');
  let soundOn = false;
  const setSound = (on: boolean) => {
    soundOn = on;
    if (on) audio.unlock();
    player.setOn(on);
    soundButton?.setAttribute('aria-pressed', String(on));
    if (import.meta.env.DEV) sessionStorage.setItem('sound', String(on));
  };

  const nav = createNavigator({
    count: stage.ids.length,
    start,
    holds: stage.holds,
    onShow: (index, written) => {
      stage.show(index, written, () => nav.settled(index));
      theater?.show(index, written);
      player.show(playlist[index]);
      player.prepare(playlist.slice(index).find((song) => song !== playlist[index]) ?? null);
      if (import.meta.env.DEV) history.replaceState(null, '', `#${stage.ids[index]}`);
      previous?.setAttribute('aria-disabled', String(index === 0));
      next?.setAttribute('aria-disabled', String(index === stage.ids.length - 1));
    },
    onFinish: () => stage.finish(),
  });

  nav.begin();
  attachGestures(window, nav);
  root.querySelectorAll<HTMLElement>('[data-begin]').forEach((button) =>
    button.addEventListener('click', () => {
      setSound(button.dataset.begin === 'sound');
      nav.jump(1);
    })
  );
  soundButton?.addEventListener('click', () => setSound(!soundOn));
  document.addEventListener('visibilitychange', () => player.setHidden(document.hidden));
  previous?.addEventListener('click', () => nav.prev());
  next?.addEventListener('click', () => nav.next());

  // While writing, saving a file reloads the page. Browsers want a click or key
  // before any sound, so pick the music back up on the first one.
  if (import.meta.env.DEV) {
    void import('./tune').then(({ attachTuner }) =>
      attachTuner(player, () => stage.ids[nav.index])
    );
    if (sessionStorage.getItem('sound') === 'true') {
      const resume = (event: Event) => {
        window.removeEventListener('pointerdown', resume);
        window.removeEventListener('keydown', resume);
        const onButton = event.target instanceof Element && event.target.closest('button');
        if (!soundOn && !onButton) setSound(true);
      };
      window.addEventListener('pointerdown', resume);
      window.addEventListener('keydown', resume);
    }
  }

  // Last, so an error above still falls back to plain text.
  window.storyReady = true;
}
