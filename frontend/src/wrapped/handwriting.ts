// A simple hand, drawn as pen strokes so it can write itself. The baseline is
// y = 0 and capitals are about 95 tall. Only the letters needed so far exist:
// to write something new, draw its missing letters here.

type Letter = [width: number, ...strokes: string[]];

const LETTERS: Record<string, Letter> = {
  O: [78, 'M38-95C10-97 1-68 3-43C5-13 21 3 41 0C66-4 76-33 72-59C68-86 52-99 31-93'],
  A: [68, 'M2 1C14-33 24-65 34-97C43-66 53-32 66 1', 'M14-33C28-37 42-38 57-36'],
  G: [76, 'M66-78C52-100 18-96 8-64C0-30 14 2 42 0C60-2 68-16 68-38', 'M42-40C52-41 62-41 72-40'],
  I: [24, 'M12-95C10-64 10-32 12 0'],
  M: [86, 'M6 0C9-32 12-64 16-95C26-68 36-42 45-18C54-44 64-70 73-96C76-64 79-32 82 0'],
  W: [88, 'M3-95C10-62 17-30 24-1C31-28 37-52 44-74C50-48 57-24 64-1C71-32 79-64 86-97'],
  a: [52, 'M41-42C28-55 6-46 5-24C5-4 22 4 33-8C39-18 41-30 42-44', 'M42-46C40-28 42-10 49 0'],
  b: [52, 'M10-95C8-63 8-31 10-2', 'M10-25C15-44 31-54 42-42C52-28 46-4 28 0C18 1 12-4 10-12'],
  c: [46, 'M41-41C33-54 12-51 6-29C2-8 13 2 26 0C34-1 40-5 44-11'],
  e: [48, 'M5-26C19-25 35-28 41-34C41-48 26-54 14-44C2-32 2-8 17-1C29 3 39-3 45-11'],
  g: [50, 'M40-41C28-54 8-48 5-26C4-8 18-2 28-8C38-16 40-31 41-46C43-20 44 9 38 25C30 39 10 36 4 23'],
  k: [48, 'M10-96C8-64 8-32 10 0', 'M40-48C30-38 20-30 11-24C22-18 34-8 45 1'],
  l: [22, 'M12-97C9-65 8-32 12-1'],
  n: [52, 'M8-48C10-32 10-16 9 0', 'M9-27C16-46 36-56 41-36C44-24 43-12 45 0'],
  o: [50, 'M26-50C10-51 2-36 3-22C4-6 16 2 28 0C42-4 48-20 45-34C42-46 33-52 21-49'],
  r: [38, 'M8-48C10-31 10-16 10 0', 'M10-25C14-40 24-50 37-45'],
  s: [40, 'M36-43C27-54 8-50 9-38C12-26 34-28 35-14C35 2 14 4 3-6'],
  t: [38, 'M18-84C16-56 14-30 16-12C18 0 27 2 35-4', 'M1-54C13-56 25-58 37-58'],
  u: [52, 'M6-48C4-26 4-2 20 0C33 0 40-20 42-46', 'M42-48C41-28 42-10 48 0'],
  '0': [54, 'M28-88C8-85 2-58 4-34C6-10 18 2 30 0C47-4 53-34 49-58C45-82 36-92 23-86'],
  '1': [32, 'M5-70C13-76 19-82 23-91C22-61 22-31 21 0'],
  '2': [56, 'M6-70C10-91 44-94 46-70C46-47 18-22 4-2C18-6 36-4 54-2'],
  '3': [52, 'M8-82C22-95 46-88 42-68C38-52 27-50 18-49C36-50 52-38 46-18C38 4 14 4 2-10'],
  '4': [58, 'M34-91C24-69 14-50 4-32C20-34 38-34 54-34', 'M42-57C41-37 40-18 40 2'],
  '6': [50, 'M42-88C20-75 4-48 5-24C6-4 22 4 36-2C51-12 48-40 30-42C18-42 8-32 6-20'],
  '9': [50, 'M44-70C36-91 10-88 8-66C8-48 28-42 40-56C44-62 45-68 44-74C45-46 42-22 34 2'],
  ',': [16, 'M9-6C11 2 8 11 2 17'],
  '’': [14, 'M8-97C10-89 8-82 4-76'],
  '–': [58, 'M2-33C18-36 36-34 54-36'],
};
const SPACE = 30;
const GAP = 9;

export interface Stroke {
  /** Where its letter starts, which is also the order it is written in. */
  x: number;
  d: string;
  /** Nobody writes perfectly straight. */
  transform: string;
}
export interface Writing {
  text: string;
  width: number;
  strokes: Stroke[];
}

export const isHandwritten = (line: string): boolean => /^_[^_]+_$/.test(line);

/** Which letters in this text haven't been drawn yet. */
export const cannotWrite = (text: string): string =>
  [...new Set(text.replace(/\s/g, ''))].filter((letter) => !(letter in LETTERS)).join('');

/** Turns text into pen strokes. It splits after a dash, so phones can use two lines. */
export function write(text: string): Writing[] {
  return text.split(/(?<=–)\s+/).map((part) => {
    let x = 0;
    const strokes: Stroke[] = [];
    [...part].forEach((letter, i) => {
      if (letter === ' ') {
        x += SPACE;
        return;
      }
      const [width, ...paths] = LETTERS[letter];
      const tilt = Math.sin(i * 12.9) * 1.6;
      const lift = Math.sin(i * 7.3) * 2.2;
      for (const d of paths) {
        strokes.push({ x, d, transform: `translate(${x} ${lift.toFixed(1)}) rotate(${tilt.toFixed(1)})` });
      }
      x += width + GAP;
    });
    return { text: part, width: x, strokes };
  });
}
