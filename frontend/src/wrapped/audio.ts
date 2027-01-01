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
    const from = song.from ?? 0;

    element.addEventListener('loadedmetadata', () => {
      if (seekTo !== null) element.currentTime = seekTo;
      seekTo = null;
    });
    // Blocked or missing songs are simply silent.
    const play = () => void element.play().catch(() => {});
    element.addEventListener('ended', () => {
      element.currentTime = Math.max(0, song.start - from);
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
        return (seekTo ?? element.currentTime) + from;
      },
      set time(value) {
        const place = Math.max(0, value - from);
        if (element.readyState === 0) seekTo = place;
        else element.currentTime = place;
      },
      get state() {
        if (element.error) return 'failed';
        return element.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA ? 'ready' : 'loading';
      },
      prepare() {
        element.preload = 'auto';
      },
      play,
      pause: () => element.pause(),
      fadeTo(level, seconds, blending) {
        if (!gain || !context) return;
        const now = context.currentTime;
        const current = gain.gain.value;
        gain.gain.cancelScheduledValues(now);
        if (blending) {
          // Two songs crossing in straight lines sag in the middle. On this curve they don't.
          const curve = Float32Array.from({ length: 64 }, (_, i) => {
            const p = ((i / 63) * Math.PI) / 2;
            return level > current ? current + (level - current) * Math.sin(p) : level + (current - level) * Math.cos(p);
          });
          gain.gain.setValueCurveAtTime(curve, now, seconds);
          return;
        }
        gain.gain.setValueAtTime(current, now);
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
