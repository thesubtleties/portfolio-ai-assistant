import { gsap } from 'gsap';
import { createAudio } from './audio';
import cues from './cues.json';
import { createFilm, type Run } from './film';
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
  let film: ReturnType<typeof createFilm> | null = null;
  const setSound = (on: boolean) => {
    soundOn = on;
    if (on) audio.unlock();
    player.setOn(on);
    if (on) film?.resync();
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
      const song = film?.state === 'done' ? film.runs[film.cues[index].run].song : null;
      if (film && song && index > 0) {
        if (song !== player.now()?.id) player.cue(song, film.cues[index].at); // looking back: pick the song up where this page goes
      } else if (!playing()) player.show(playlist[index]);
      player.prepare(playlist.slice(index).find((song) => song !== playlist[index]) ?? null);
      if (import.meta.env.DEV) history.replaceState(null, '', `#${stage.ids[index]}`);
      previous?.setAttribute('aria-disabled', String(index === 0));
      next?.setAttribute('aria-disabled', String(index === stage.ids.length - 1));
    },
    onFinish: () => stage.finish(),
  });

  // It plays by itself, in time with the songs, and hands over the controls at the
  // end. Landing on a page by its address, or asking for less motion, keeps the
  // scrolling version.
  const byItself = !reduced && !start && !new URLSearchParams(location.search).has('scroll');
  const playing = () => film?.state === 'playing' || film?.state === 'paused';
  const timing = import.meta.env.DEV && new URLSearchParams(location.search).has('time');
  const settle = () => player.setHidden(document.hidden || film?.state === 'paused');
  // Nobody touches the screen for a while, so ask phones not to go dark.
  let awake: WakeLockSentinel | null = null;
  const stayAwake = async () => {
    const wanted = film?.state === 'playing' && !document.hidden;
    if (!wanted) {
      void awake?.release().catch(() => {});
      awake = null;
    } else if (!awake || awake.released) {
      awake = await navigator.wakeLock?.request('screen').catch(() => null) ?? null;
    }
  };
  const hint = root.querySelector('[data-hint]');
  const pauseButton = root.querySelector('[data-pause]');
  let hinting: ReturnType<typeof setTimeout>;
  const remind = () => {
    hint?.classList.add('shown');
    clearTimeout(hinting);
    hinting = setTimeout(() => hint?.classList.remove('shown'), 2600);
  };
  if (byItself || timing) {
    film = createFilm({
      ids: stage.ids,
      runs: cues.runs as unknown as Run[],
      show: (index) => (index === nav.index ? undefined : nav.jump(index)),
      cue: (song, seconds, blend) => player.cue(song, seconds, blend),
      ready: (song) => player.prepare(song),
      heard: (song) => player.heard(song),
      loading: (song) => player.state(song) === 'loading',
      onState: (state) => {
        root.dataset.film = state;
        gsap.globalTimeline.paused(state === 'paused');
        pauseButton?.setAttribute('aria-label', state === 'paused' ? 'Play' : 'Pause');
        settle();
        void stayAwake();
      },
    });
  }
  const toggle = () => (film?.state === 'paused' ? film.resume() : film?.pause());
  const controls = {
    next: () => {
      if (playing()) remind();
      else if (film?.state === 'idle' && nav.index === 0) film.start();
      else nav.next();
    },
    prev: () => (playing() ? remind() : nav.prev()),
  };
  if (film) {
    let last = performance.now();
    gsap.ticker.add(() => {
      const now = performance.now();
      film!.tick(Math.min(0.25, (now - last) / 1000)); // a hidden tab stops, and so does the story
      last = now;
    });
    pauseButton?.addEventListener('click', toggle);
    // Anywhere else works too, like any video.
    root.addEventListener('click', (event) => {
      if (playing() && !(event.target as Element).closest('a, button')) toggle();
    });
    window.addEventListener('keydown', (event) => {
      if (event.key !== ' ' || !playing() || (event.target as Element).closest?.('a, button')) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (!event.repeat) toggle();
    });
  }

  nav.begin();
  attachGestures(window, controls);
  let tuning: ReturnType<typeof setInterval> | undefined;
  const begin = (button: HTMLElement) => {
    const go = (sound: boolean) => {
      clearInterval(tuning);
      tuning = undefined;
      setSound(sound);
      if (film) film.start();
      else nav.jump(1);
    };
    const song = playlist[0];
    if (button.dataset.begin !== 'sound' || !song) return go(false);
    if (tuning) return;
    // Hold the curtain until the first song is ready. Nobody waits forever, though.
    audio.unlock(); // has to happen during the tap
    player.prepare(song, true);
    const label = button.textContent;
    const since = performance.now();
    const check = () => {
      const waited = performance.now() - since;
      if (player.state(song) !== 'loading' || waited > 12000) {
        button.textContent = label;
        button.removeAttribute('aria-busy');
        go(true);
      } else if (waited > 250 && !button.ariaBusy) {
        button.textContent = 'Tuning up…';
        button.ariaBusy = 'true';
      }
    };
    tuning = setInterval(check, 60);
    check();
  };
  root.querySelectorAll<HTMLElement>('[data-begin]').forEach((button) =>
    button.addEventListener('click', () => {
      begin(button);
    })
  );
  soundButton?.addEventListener('click', () => setSound(!soundOn));
  document.addEventListener('visibilitychange', () => {
    settle();
    void stayAwake(); // phones let go of it whenever you look away
  });
  previous?.addEventListener('click', controls.prev);
  next?.addEventListener('click', controls.next);

  // While writing, saving a file reloads the page. Browsers want a click or key
  // before any sound, so pick the music back up on the first one.
  if (import.meta.env.DEV) {
    if (film && timing) {
      const pages = [...root.querySelectorAll('.moment')];
      const texts = pages.map((page) => [...page.querySelectorAll('.line > .sr-only')].map((line) => line.textContent).join(' ') || '(no words)');
      void import('./desk').then(({ attachDesk }) => attachDesk({ film: film!, ids: stage.ids, texts, toggle, sound: () => { if (!soundOn) setSound(true); } }));
    }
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
