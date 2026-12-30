// Everything you read in /2026 lives here: words, order, colors and pace.
//   *words*  are picked out in the accent color
//   ~words~  appear, then fade away
// Keep punctuation inside the marks: *something.* not *something*.

export type Ink = 'light' | 'dark';
export const INK: Record<Ink, string> = { light: '#F8F9FA', dark: '#2C3E50' };

export interface Moment {
  id: string;
  chapter: string;
  kind: 'opening' | 'text' | 'blank' | 'closing';
  lines: string[];
  bg: string;
  /** Color to pass through on the way in, when a direct blend looks muddy. */
  via?: string;
  ink: Ink;
  accent: string;
  /** 1 is normal. Higher is slower. */
  pace: number;
}

type Look = Pick<Moment, 'chapter' | 'bg' | 'ink' | 'accent'> &
  Partial<Pick<Moment, 'via' | 'pace'>>;

const say = (id: string, look: Look, ...lines: string[]): Moment => ({
  pace: 1,
  ...look,
  id,
  kind: 'text',
  lines,
});

const paper = { bg: '#F8F9FA', ink: 'dark', accent: '#3A6491' } as const;
const before: Look = { chapter: 'before', bg: '#405165', ink: 'light', accent: '#F2C879' };
const nashville: Look = { chapter: 'nashville', bg: '#6E2A4A', ink: 'light', accent: '#F2A65A' };
const bike: Look = { chapter: 'bike', bg: '#9C3F1E', ink: 'light', accent: '#FFD9A0' };
const august = { chapter: 'august', ink: 'light', pace: 1.7 } as const;
const mocha: Look = { chapter: 'mocha', bg: '#35231D', ink: 'light', accent: '#E0B48A', pace: 1.4 };
const people: Look = { chapter: 'people', bg: '#1F5C5C', ink: 'light', accent: '#F2C879' };
const phoenix: Look = { chapter: 'home', bg: '#C9A772', ink: 'dark', accent: '#7A2E1E' };
const home: Look = { chapter: 'home', bg: '#1F4A36', ink: 'light', accent: '#F2C879', pace: 1.2 };
const building: Look = { chapter: 'building', bg: '#3A6491', ink: 'light', accent: '#F2C879' };

export const story: Moment[] = [
  { id: 'opening', kind: 'opening', chapter: 'opening', lines: ['2026'], pace: 1, ...paper },

  say('before-1', before, 'A few years ago I sold the fast car, left my job, and moved in with my parents to learn to code.'),
  say('before-2', before, 'It turned out to be one of the *best decisions* I’ve made.'),
  say('before-3', before, 'I got a new career.', 'And I got to see my mom and my stepdad, Dick, *every day.*'),

  say('nashville-1', nashville, 'In March, I moved to *Nashville.*'),
  say('nashville-2', nashville, 'I still treat seeing a squirrel like a whole event.'),
  say('nashville-3', nashville, 'I put more miles on my electric scooter than on my car.'),
  say('nashville-4', nashville, 'The burgers are great.', 'The tacos… I’m from Phoenix.'),

  say('bike-1', bike, 'Then I got a motorcycle.', 'Something I’d *always* wanted to do.'),
  say('bike-2', bike, 'The *journey* is part of the adventure, not just the destination.'),

  say('august-1', { ...august, bg: '#A85A6A', accent: '#FFE3D3' }, 'Dick got me into computers.'),
  say('august-2', { ...august, bg: '#4A2A48', accent: '#F0B7B0' }, 'Now it’s my career.'),
  say('august-3', { ...august, bg: '#141D2E', accent: '#F0B7B0' }, 'I’m not sure he knew how much that meant.'),

  say('mocha-1', mocha, 'In June I wrote:', '~Mocha and~ Pi are doing great.'),
  say('mocha-2', mocha, 'Mocha was my first cat.', 'A bit particular about her people.'),
  say('mocha-3', mocha, 'I got her.', 'She got *me.*'),

  { id: 'quiet', kind: 'blank', chapter: 'quiet', lines: [], bg: '#C9C6C1', ink: 'dark', accent: '#2C3E50', pace: 3 },

  say('people-1', people, 'Old friends came to visit.', 'I made some new ones.', 'Mom came too.'),
  say('people-2', people, 'Keep the ones *worth keeping.*'),

  say('home-1', phoenix, 'Pi took her first flight, and made friends the whole way.'),
  say('home-2', phoenix, 'Phoenix was bright.', 'Dusty.', 'Flat.'),
  say('home-3', home, 'And now I see a house in Nashville and think,', '*oh man, that just looks like a home.*'),

  say('building-1', building, 'At work, it finally feels like we’re building *something.*'),

  say('2027-1', { chapter: '2027', ...paper }, '*Upward.*'),
  say('2027-2', { chapter: '2027', ...paper }, 'By next December, I want to look like I work out.'),

  { id: 'closing', kind: 'closing', chapter: 'closing', lines: ['Thanks for being here.'], pace: 1, ...paper },
];
