import type { Track } from './player';
import type { Song } from './songs';

type WebkitWindow = Window & { webkitAudioContext?: typeof AudioContext };

/**
 * Songs played through Web Audio, because iPhones ignore volume changes on
 * plain audio elements. Call unlock() from a click or tap before playing.
 */
export function createAudio() {
  let context: AudioContext | null = null;
  const connects: Array<(context: AudioContext) => void> = [];

  const createTrack = (song: Song): Track => {
    const element = new Audio();
    element.preload = 'none';
    element.src = `/audio/${song.file}`;
    let gain: GainNode | null = null;
    let seekTo: number | null = null;

    element.addEventListener('loadedmetadata', () => {
      if (seekTo !== null) element.currentTime = seekTo;
      seekTo = null;
    });
    // Blocked or missing songs are simply silent.
    const play = () => void element.play().catch(() => {});
    element.addEventListener('ended', () => {
      element.currentTime = song.start;
      play();
    });

    connects.push((ctx) => {
      gain = ctx.createGain();
      gain.gain.value = 0;
      ctx.createMediaElementSource(element).connect(gain).connect(ctx.destination);
      element.load(); // inside the tap, so phones let it play later
    });

    return {
      get time() {
        return seekTo ?? element.currentTime;
      },
      set time(value) {
        if (element.readyState === 0) seekTo = value;
        else element.currentTime = value;
      },
      prepare() {
        element.preload = 'auto';
      },
      play,
      pause: () => element.pause(),
      fadeTo(level, seconds) {
        if (!gain || !context) return;
        const now = context.currentTime;
        const from = gain.gain.value;
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(from, now);
        gain.gain.linearRampToValueAtTime(level, now + seconds);
      },
    };
  };

  const unlock = () => {
    const Context = window.AudioContext ?? (window as WebkitWindow).webkitAudioContext;
    if (!context && Context) {
      const created = new Context();
      context = created;
      connects.forEach((connect) => connect(created));
    }
    void context?.resume();
  };

  return { createTrack, unlock };
}
