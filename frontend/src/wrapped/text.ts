export interface Word {
  text: string;
  accent: boolean;
  vanish: boolean;
}

export const parseLine = (line: string): Word[] =>
  line.split(/(\*[^*]+\*|~[^~]+~)/).flatMap((part) => {
    const accent = part.startsWith('*');
    const vanish = part.startsWith('~');
    const text = accent || vanish ? part.slice(1, -1) : part;
    return text
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => ({ text: word, accent, vanish }));
  });

export const plainText = (line: string): string =>
  parseLine(line.replace(/^_([^_]+)_$/, '$1'))
    .map((word) => word.text)
    .join(' ');
