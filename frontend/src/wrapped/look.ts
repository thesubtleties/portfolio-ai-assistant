// The colors a page can use in story.md, by name.

export type Ink = 'light' | 'dark';
export const INK: Record<Ink, string> = { light: '#F8F9FA', dark: '#2C3E50' };

export interface Look {
  bg: string;
  ink: Ink;
  /** For *words like this*. */
  accent: string;
}

export const COLORS: Record<string, Look> = {
  white: { bg: '#F8F9FA', ink: 'dark', accent: '#3A6491' },
  gray: { bg: '#C9C6C1', ink: 'dark', accent: '#2C3E50' },
  sky: { bg: '#74B4DB', ink: 'dark', accent: '#7A2E1E' },
  slate: { bg: '#405165', ink: 'light', accent: '#F2C879' },
  blue: { bg: '#3A6491', ink: 'light', accent: '#F2C879' },
  black: { bg: '#18161B', ink: 'light', accent: '#9CCB85' },
  navy: { bg: '#141D2E', ink: 'light', accent: '#F0B7B0' },
  berry: { bg: '#6E2A4A', ink: 'light', accent: '#F2A65A' },
  ember: { bg: '#9C3F1E', ink: 'light', accent: '#FFD9A0' },
  rose: { bg: '#A85A6A', ink: 'light', accent: '#FFE3D3' },
  plum: { bg: '#4A2A48', ink: 'light', accent: '#F0B7B0' },
  coffee: { bg: '#35231D', ink: 'light', accent: '#E0B48A' },
  teal: { bg: '#1F5C5C', ink: 'light', accent: '#F2C879' },
  forest: { bg: '#1F4A36', ink: 'light', accent: '#F2C879' },
  sand: { bg: '#C9A772', ink: 'dark', accent: '#7A2E1E' },
};

const luminance = (hex: string): number => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export const contrast = (a: string, b: string): number => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

/** A look for any color, with whichever text reads better on it. */
export const lookFor = (bg: string): Look => {
  const ink: Ink = contrast(INK.light, bg) >= contrast(INK.dark, bg) ? 'light' : 'dark';
  return { bg, ink, accent: INK[ink] };
};
