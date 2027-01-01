import type { Film } from './film';
import { retime, type Run } from './film';

/** Seconds per beat, and where the first one lands. */
const BEATS: Record<string, [length: number, first: number]> = {
  'shooting stars quiet': [60 / 77.5, 0.1], 'shooting stars big': [60 / 77.5, 0.1], 'shooting stars again': [60 / 77.5, 0.1], glorious: [60 / 140, 0.39],
  'pink skies': [60 / 86.4, 0.06], parachute: [60 / 76.2, 0.66], chant: [60 / 112, 0.28],
};
const clock = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toFixed(2).padStart(5, '0')}`;

interface DeskOptions {
  film: Film;
  ids: string[];
  /** The start of each page's words, so the list is easy to read. */
  texts: string[];
  /** Turn the sound on. Browsers want a click first. */
  sound(): void;
  toggle(): void;
}

/** A desk for timing pages to the songs. Only runs in `npm run dev`. */
export function attachDesk({ film, ids, texts, sound, toggle }: DeskOptions): void {
  const shop = `http://${location.hostname}:4600/cues`;
  const saved: Run[][] = [];
  let snap = true;
  let dirty = false;

  const panel = document.createElement('div');
  panel.dataset.tune = '';
  panel.innerHTML = `<style>
    [data-tune]{position:fixed;z-index:9;left:10px;bottom:10px;width:min(33rem,calc(100vw - 20px));padding:9px 11px;border-radius:9px;background:#10131cf0;color:#eef;font:12.5px/1.45 ui-monospace,monospace;box-shadow:0 6px 24px #0007}
    [data-tune] button{padding:4px 8px;border:0;border-radius:5px;background:#323a52;color:#fff;font:inherit;cursor:pointer}
    [data-tune] button:hover{background:#46517a}[data-tune] .go{background:#a8412f}[data-tune] .lit{background:#c98b2b;color:#111}
    [data-tune] .row{display:flex;gap:5px;flex-wrap:wrap;align-items:center;margin-top:6px}
    [data-tune] .list{max-height:38vh;overflow:auto;overscroll-behavior:contain;touch-action:pan-y;margin-top:7px;border-top:1px solid #fff2}
    [data-tune] .list div{display:flex;gap:9px;padding:2px 4px;cursor:pointer;white-space:nowrap;overflow:hidden}
    [data-tune] .list div:hover{background:#fff1}[data-tune] .list .here{background:#a8412f88}
    [data-tune] .dot{width:9px;height:9px;border-radius:50%;background:#333;display:inline-block}[data-tune] .dot.on{background:#ffc857}
    [data-tune] small{opacity:.65}</style>
    <div><span class="dot"></span> <b data-now></b></div><div><small data-text></small></div>
    <div class="row"><button data-do="play" class="go">Play</button><button data-do="again">Replay this page (R)</button><button data-do="tap" class="go">Next page NOW (T)</button><button data-do="hold">I'll tap them all</button></div>
    <div class="row"><small>This page starts:</small><button data-move="-1">-1s</button><button data-move="-.2">-.2</button><button data-beat="-1">a beat earlier (,)</button><button data-beat="1">a beat later (.)</button><button data-move=".2">+.2</button><button data-move="1">+1s</button></div>
    <div class="row"><button data-do="snap" class="lit">Snap to beat</button><button data-do="undo">Undo</button><button data-do="save" class="go">Save</button><button data-do="list">All pages</button><small data-note></small></div>
    <div class="list" hidden></div>`;
  document.body.append(panel);
  const find = <T extends HTMLElement>(selector: string) => panel.querySelector<T>(selector)!;
  const note = (text: string) => { find('[data-note]').textContent = text; };
  const list = find('.list');

  const beatOf = () => BEATS[film.runs[film.cues[film.index].run].song] ?? [0.5, 0];
  const toBeat = (at: number) => {
    const [length, first] = beatOf();
    return snap ? first + Math.round((at - first) / length) * length : at;
  };
  const change = (runs: Run[]) => {
    saved.push(film.runs);
    film.edit(runs);
    dirty = true;
    note('not saved yet');
    fill();
  };
  const fill = () => {
    if (list.hidden) return;
    list.replaceChildren(...film.cues.slice(1).map((cue, i) => {
      const line = document.createElement('div');
      const next = film.cues[i + 2];
      line.className = i + 1 === film.index ? 'here' : '';
      line.textContent = `${clock(cue.time)}  ${(next ? next.time - cue.time : 0).toFixed(1).padStart(4)}s  ${cue.id.padEnd(12)} ${texts[i + 1].slice(0, 44)}`;
      line.style.whiteSpace = 'pre';
      line.addEventListener('click', () => { sound(); film.seek(cue.time); });
      return line;
    }));
  };
  const again = () => { sound(); film.seek(Math.max(0, film.cues[Math.max(1, film.index)].time - 2.5)); };
  const nudge = (seconds: number) => {
    const cue = film.cues[film.index];
    if (!cue || film.index < 1) return;
    change(retime(film.runs, cue.id, cue.at + seconds));
    again();
  };
  const tap = () => {
    const [here, next] = [film.cues[film.index], film.cues[film.index + 1]];
    if (!next || film.index < 1) return;
    if (next.run === here.run) {
      change(retime(film.runs, next.id, toBeat(film.at), film.hold));
      film.hold ? jump(film.index + 1) : undefined;
      return;
    }
    // The last page of a song: this is where the next song takes over.
    change(film.runs.map((run, i) => (i === here.run ? { ...run, end: Math.round(Math.max(here.at + 1.5, toBeat(film.at)) * 100) / 100 } : run)));
    if (film.hold) jump(film.index + 1);
  };
  const jump = (index: number) => {
    film.hold = false;
    const time = film.cues[index].time;
    if (film.cues[index].run !== film.cues[index - 1].run) film.seek(time);
    else film.tick(0.02);
    film.hold = true;
  };
  const save = async () => {
    try {
      const answer = await fetch(shop, { method: 'PUT', body: JSON.stringify({ runs: film.runs }) });
      if (!answer.ok) throw new Error(String(answer.status));
      dirty = false;
      note('saved');
    } catch {
      note('could not save. Tell Claude.');
    }
  };

  const actions: Record<string, () => void> = {
    play: () => { sound(); if (film.state === 'playing' || film.state === 'paused') toggle(); else film.seek(film.cues[Math.max(1, film.index)].time); },
    again, tap, save: () => void save(),
    hold: () => { film.hold = !film.hold; find('[data-do="hold"]').classList.toggle('lit', film.hold); note(film.hold ? 'pages wait for you now' : ''); },
    snap: () => { snap = !snap; find('[data-do="snap"]').classList.toggle('lit', snap); },
    undo: () => { const last = saved.pop(); if (last) { film.edit(last); fill(); note('undone, not saved yet'); } },
    list: () => { list.hidden = !list.hidden; fill(); list.querySelector('.here')?.scrollIntoView({ block: 'center' }); },
  };
  panel.addEventListener('click', (event) => {
    event.stopPropagation(); // the story pauses when it's clicked
    const button = (event.target as HTMLElement).closest('button');
    if (!button) return;
    button.blur();
    if (button.dataset.do) actions[button.dataset.do]();
    if (button.dataset.move) nudge(Number(button.dataset.move));
    if (button.dataset.beat) nudge(Number(button.dataset.beat) * beatOf()[0]);
  });
  // Scrolling in here is for the list, not the story.
  for (const type of ['wheel', 'touchstart', 'touchend']) panel.addEventListener(type, (event) => event.stopPropagation(), { passive: true });
  window.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key.toLowerCase();
    if (key === 't') tap();
    if (key === 'r') again();
    if (key === ',') nudge(-beatOf()[0]);
    if (key === '.') nudge(beatOf()[0]);
  });
  window.addEventListener('beforeunload', (event) => { if (dirty) event.preventDefault(); });

  let seen = -1;
  setInterval(() => {
    const cue = film.cues[film.index];
    const next = film.cues[film.index + 1];
    const [length, first] = beatOf();
    find('.dot').classList.toggle('on', film.state === 'playing' && (((film.at - first) % length) + length) % length < 0.13);
    const left = next ? (next.run === cue.run ? next.at : film.runs[cue.run].end) - film.at : 0;
    find('[data-now]').textContent = `${ids[film.index]}  ${film.runs[cue.run].song} ${clock(film.at)}  next in ${left.toFixed(1)}s`;
    find('[data-text]').textContent = texts[film.index].slice(0, 70);
    find('[data-do="play"]').textContent = film.state === 'playing' ? 'Pause' : 'Play';
    if (seen !== film.index) { seen = film.index; fill(); list.querySelector('.here')?.scrollIntoView({ block: 'nearest' }); }
  }, 60);

  // Pick up where the last save left off.
  void fetch(shop).then((answer) => answer.json()).then((kept: { runs?: Run[] }) => { if (kept.runs) { film.edit(kept.runs); note('loaded your last save'); fill(); } }).catch(() => note('the save shop is closed'));
}
