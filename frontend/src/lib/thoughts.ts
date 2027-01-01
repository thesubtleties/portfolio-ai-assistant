interface ThoughtLike {
  id: string;
  data: { date: Date; link?: string };
}

export const hrefFor = (entry: ThoughtLike): string =>
  entry.data.link ?? `/thoughts/${entry.id}`;

export const newestFirst = <T extends ThoughtLike>(entries: T[]): T[] =>
  [...entries].sort((a, b) => b.data.date.getTime() - a.data.date.getTime());

export const formatDate = (date: Date): string =>
  new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' }).format(date);
