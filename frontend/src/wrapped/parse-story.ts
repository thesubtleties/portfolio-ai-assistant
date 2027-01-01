import { cannotWrite, isHandwritten } from './handwriting';
import { COLORS, lookFor, type Look } from './look';
import { songs } from './songs';

export interface Moment extends Look {
  id: string;
  kind: 'opening' | 'text' | 'blank' | 'closing';
  lines: string[];
  /** How many beats to hold before each line. */
  beats: number[];
  /** How many beats a page with no words waits before letting go. */
  hold: number;
  /** A name from songs.ts, or null for silence. */
  song: string | null;
  /** 1 is normal. Higher is slower. */
  pace: number;
}

const PACES: Record<string, number> = { normal: 1, slow: 1.5, slower: 2.2 };

const slug = (name: string) =>
  name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section';

const tidy = (line: string) =>
  line
    .replace(/\.\.\./g, '…')
    .replace(/(^|[\s(*~])"/g, '$1“')
    .replace(/"/g, '”')
    .replace(/'/g, '’')
    // Keep punctuation with the marked word, so it never wraps on its own.
    .replace(/(\*|~)([^*~]+)\1([.,!?;:…”’)]+)/g, '$1$2$3$1');

function choose<T>(kind: string, name: string, options: Record<string, T>, line: number): T {
  if (Object.hasOwn(options, name)) return options[name];
  throw new Error(
    `story.md line ${line}: there is no ${kind} called "${name}". Try: ${Object.keys(options).join(', ')}`
  );
}

interface Page {
  look: Look;
  song: string | null;
  pace: number;
  lines: string[];
  beats: number[];
  /** Beats waiting for the next line. */
  held: number;
  blank: boolean;
}

/** Turns story.md into the pages of /2026. The top of story.md explains the format. */
export function parseStory(text: string): Moment[] {
  const sections: Array<{ name: string; pages: Page[] }> = [];
  let look = COLORS.white;
  let song: string | null = null;
  let pace = 1;
  let page: Page | null = null;

  const finishPage = () => {
    if (page && (page.lines.length || page.blank)) sections.at(-1)?.pages.push(page);
    page = null;
  };

  text.split(/\r?\n/).forEach((raw, i) => {
    const line = raw.trim();
    const number = i + 1;
    if (!line || line.startsWith('>')) return;

    const heading = line.match(/^#\s+(.+)$/);
    if (heading) {
      finishPage();
      sections.push({ name: heading[1], pages: [] });
      return;
    }
    if (!sections.length) return;
    if (/^-{3,}$/.test(line)) return finishPage();

    const setting = page?.lines.length ? null : line.match(/^(song|color|pace)\s*:\s*(.+)$/i);
    if (setting) {
      const value = setting[2].trim();
      const name = value.toLowerCase();
      const kind = setting[1].toLowerCase();
      if (kind === 'song') {
        if (name !== 'none') choose('song', name, songs, number);
        song = name === 'none' ? null : name;
      } else if (kind === 'pace') {
        pace = choose('pace', name, PACES, number);
      } else {
        look = /^#[0-9a-f]{6}$/i.test(value) ? lookFor(value) : choose('color', name, COLORS, number);
      }
      if (page) Object.assign(page, { look, song, pace });
      return;
    }

    page ??= { look, song, pace, lines: [], beats: [], held: 0, blank: false };
    if (/^\(just color\)$/i.test(line)) page.blank = true;
    else if (/^\(beat\)$/i.test(line)) page.held++;
    else {
      const text = tidy(line);
      const missing = isHandwritten(text) ? cannotWrite(text.slice(1, -1)) : '';
      if (missing) {
        throw new Error(`story.md line ${number}: I haven't drawn these letters by hand yet: ${missing}. Ask Claude to add them.`);
      }
      page.lines.push(text);
      page.beats.push(page.held);
      page.held = 0;
    }
  });
  finishPage();

  const used = new Set<string>();
  const moments = sections.flatMap(({ name, pages }) => {
    let base = slug(name);
    for (let n = 2; used.has(base); n++) base = `${slug(name)}-again${n > 2 ? n : ''}`;
    if (pages.length) used.add(base);
    return pages.map((p, i): Moment => ({
      id: pages.length > 1 ? `${base}-${i + 1}` : base,
      kind: p.lines.length ? 'text' : 'blank',
      lines: p.lines,
      beats: p.beats,
      hold: p.lines.length ? 0 : p.held,
      song: p.song,
      pace: p.pace,
      ...p.look,
    }));
  });
  if (moments.length > 1) {
    moments[0].kind = 'opening';
    moments[moments.length - 1].kind = 'closing';
  }
  return moments;
}
