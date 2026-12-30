import type { Navigator } from './navigator';

type Step = -1 | 0 | 1;

const QUIET_MS = 180; // a pause this long ends a gesture
const MIN_GAP_MS = 600; // soonest a fresh push can count during momentum
const NUDGE = 12; // total movement needed to count as a gesture
const PUSH = 30; // smallest event that can count as a fresh push
const SWIPE_PX = 40;

/**
 * Trackpads keep sending events long after the fingers lift. This lets one
 * step through per gesture, and allows another when the wheel goes quiet,
 * changes direction, or clearly speeds up again.
 */
export function createWheelGate(): (deltaY: number, now: number) => Step {
  let armed = true;
  let total = 0;
  let average = 0;
  let lastAt = -Infinity;
  let firedAt = -Infinity;
  let lastDirection = 0;

  return (deltaY, now) => {
    const direction = Math.sign(deltaY) as Step;
    if (direction === 0) return 0;
    const size = Math.abs(deltaY);

    if (now - lastAt > QUIET_MS || direction !== lastDirection) {
      armed = true;
      total = 0;
      average = 0;
    } else if (now - firedAt > MIN_GAP_MS && size > PUSH && size > average * 2) {
      armed = true;
      total = 0;
    }
    lastAt = now;
    lastDirection = direction;
    average = average === 0 ? size : average * 0.8 + size * 0.2;

    if (!armed) return 0;
    total += size;
    if (total < NUDGE) return 0;
    armed = false;
    firedAt = now;
    return direction;
  };
}

export interface KeyInput {
  key: string;
  shiftKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
  repeat: boolean;
  /** Focus is on a link or button, which uses Space itself. */
  onControl: boolean;
}

export function keyStep(event: KeyInput): Step {
  if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return 0;
  if (event.key === ' ') {
    if (event.onControl) return 0;
    return event.shiftKey ? -1 : 1;
  }
  if (['ArrowDown', 'ArrowRight', 'PageDown'].includes(event.key)) return 1;
  if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(event.key)) return -1;
  return 0;
}

export function attachGestures(
  target: Window,
  nav: Pick<Navigator, 'next' | 'prev'>
): void {
  const move = (step: Step) => {
    if (step === 1) nav.next();
    if (step === -1) nav.prev();
  };

  const gate = createWheelGate();
  target.addEventListener(
    'wheel',
    (event) => {
      if (event.ctrlKey) return; // pinch to zoom
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return; // swipe back
      event.preventDefault();
      const unit =
        event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? target.innerHeight : 1;
      move(gate(event.deltaY * unit, event.timeStamp));
    },
    { passive: false }
  );

  target.addEventListener('keydown', (event) => {
    const onControl =
      event.target instanceof Element && event.target.closest('a, button') !== null;
    const step = keyStep({
      key: event.key,
      shiftKey: event.shiftKey,
      ctrlKey: event.ctrlKey,
      metaKey: event.metaKey,
      altKey: event.altKey,
      repeat: event.repeat,
      onControl,
    });
    if (step === 0) return;
    event.preventDefault();
    move(step);
  });

  let from: { x: number; y: number } | null = null;
  target.addEventListener('touchstart', (event) => {
    const touch = event.touches[0];
    from = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
  });
  target.addEventListener('touchend', (event) => {
    if (!from) return;
    const touch = event.changedTouches[0];
    const x = touch.clientX - from.x;
    const y = touch.clientY - from.y;
    from = null;
    if (Math.abs(y) < SWIPE_PX || Math.abs(y) < Math.abs(x)) return;
    move(y < 0 ? 1 : -1);
  });
}
