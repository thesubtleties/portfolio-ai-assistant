import type { Player } from './player';

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${(seconds % 60).toFixed(1).padStart(4, '0')}`;

/** A small panel for finding song times while writing. Only runs in `npm run dev`. */
export function attachTuner(player: Player, momentId: () => string): void {
  const panel = document.createElement('div');
  panel.dataset.tune = '';
  panel.style.cssText =
    'position:fixed;z-index:9;left:12px;bottom:12px;display:flex;gap:8px;align-items:center;' +
    'padding:8px 12px;border-radius:8px;background:#000b;color:#fff;font:13px monospace';
  const label = document.createElement('span');
  panel.append(label);

  const nudge = (seconds: number) => {
    const now = player.now();
    if (now) now.track.time = Math.max(0, now.track.time + seconds);
  };
  for (const [text, seconds] of [['-15', -15], ['-5', -5], ['+5', 5], ['+15', 15]] as const) {
    const button = document.createElement('button');
    button.textContent = text;
    button.style.cssText = 'padding:3px 7px;font:inherit;cursor:pointer';
    button.addEventListener('click', () => {
      nudge(seconds);
      button.blur(); // so the arrow keys and Space go back to the story
    });
    panel.append(button);
  }
  window.addEventListener('keydown', (event) => {
    if (event.key === '[') nudge(-5);
    if (event.key === ']') nudge(5);
  });

  setInterval(() => {
    const now = player.now();
    label.textContent = `${momentId()} | ${now ? `${now.id} ${clock(now.track.time)}` : 'no song'}`;
  }, 100);
  document.body.append(panel);
}
