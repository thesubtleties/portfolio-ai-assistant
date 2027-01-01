import type { Track } from './player';
import type { Song } from './songs';

/** How long a song takes to drift back in after it has played to the end. */
const RETURN = 8;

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
    let level = 0; // how loud it's meant to be
    const from = song.from ?? 0;

    element.addEventListener('loadedmetadata', () => {
      if (seekTo !== null) element.currentTime = seekTo;
      seekTo = null;
    });
    // Blocked or missing songs are simply silent.
    const play = () => void element.play().catch(() => {});
    element.addEventListener('ended', () => {
      element.currentTime = Math.max(0, song.start - from);
      if (gain && context && level > 0) {
        // From nothing, slowly at first, so it doesn't matter where it picks up.
        const loud = level;
        const now = context.currentTime;
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueCurveAtTime(Float32Array.from({ length: 96 }, (_, i) => loud * (i / 95) ** 1.7), now, RETURN);
      }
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
      fadeTo(target, seconds, blending) {
        level = target;
        if (!gain || !context) return;
        const now = context.currentTime;
        const current = gain.gain.value;
        gain.gain.cancelScheduledValues(now);
        if (blending) {
          // Two songs crossing in straight lines sag in the middle. On this curve they don't.
          const curve = Float32Array.from({ length: 64 }, (_, i) => {
            const p = ((i / 63) * Math.PI) / 2;
            return target > current ? current + (target - current) * Math.sin(p) : target + (current - target) * Math.cos(p);
          });
          gain.gain.setValueCurveAtTime(curve, now, seconds);
          return;
        }
        gain.gain.setValueAtTime(current, now);
        gain.gain.linearRampToValueAtTime(target, now + seconds);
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
