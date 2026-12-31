// The last screen: where to find me, and whose songs these are.

/** Small icons, drawn on a 24 by 24 square. */
export const ICONS = {
  linkedin: 'M4.6 9.2H8V20H4.6ZM6.3 3.8a2 2 0 1 1 0 4 2 2 0 0 1 0-4ZM10.2 9.2h3.2v1.5c.6-1 1.8-1.8 3.4-1.8 3 0 3.8 1.9 3.8 4.7V20h-3.4v-5.7c0-1.4-.3-2.5-1.7-2.5s-1.9 1.1-1.9 2.5V20h-3.4Z',
  github: 'M12 2.5c-5.3 0-9.6 4.3-9.6 9.6 0 4.2 2.7 7.8 6.6 9.1.5.1.7-.2.7-.5v-1.8c-2.4.4-3-.6-3.2-1.1-.1-.3-.6-1.1-1-1.4-.3-.2-.8-.6 0-.6.8 0 1.3.7 1.5 1 .9 1.5 2.2 1 2.8.8.1-.6.3-1 .6-1.3-2.1-.2-4.4-1.1-4.4-4.7 0-1 .4-1.9 1-2.6-.1-.2-.4-1.2.1-2.5 0 0 .8-.3 2.6 1a9 9 0 0 1 4.8 0c1.8-1.2 2.6-1 2.6-1 .5 1.3.2 2.3.1 2.5.6.7 1 1.5 1 2.6 0 3.7-2.2 4.5-4.4 4.7.4.3.7.9.7 1.8v2.6c0 .3.2.6.7.5a9.6 9.6 0 0 0 6.6-9.1c0-5.3-4.3-9.6-9.6-9.6Z',
  email: 'M3 5.5h18v13H3ZM5.2 7.4 12 12.6l6.800-5.200v-.1H5.2ZM19.200 9.400 12 14.900 4.800 9.400v7.300h14.400Z',
  site: 'M7.600 3.200 11 7h2.200l4.600-5 1.300 1.200L15.700 7H20c.8 0 1.500.700 1.500 1.500v11c0 .8-.700 1.500-1.500 1.500H4c-.8 0-1.500-.700-1.500-1.500v-11C2.500 7.700 3.200 7 4 7h4.700L6.300 4.400ZM4.600 9.100v9.800h14.800V9.100Z',
  thoughts: 'M5 3h14v18H5ZM7 5v14h10V5ZM8.500 8h7v1.500h-7ZM8.500 11.200h7v1.500h-7ZM8.500 14.400h4.500v1.500H8.500Z',
  spotify: 'M12 2.500a9.500 9.500 0 1 0 0 19 9.500 9.500 0 0 0 0-19Zm4.400 13.700c-.2.300-.6.400-.9.200-2.400-1.500-5.500-1.800-9.100-1-.8.200-1.100-1-.3-1.200 3.900-.9 7.300-.500 10 1.100.4.200.500.600.3.900Zm1.200-2.600c-.2.400-.7.500-1.100.300-2.800-1.700-7-2.200-10.300-1.200-1 .3-1.400-1.200-.4-1.500 3.700-1.100 8.400-.6 11.500 1.300.4.200.5.700.3 1.100Zm.1-2.700C14.400 8.900 8.900 8.700 5.700 9.700c-1.200.3-1.700-1.500-.5-1.900 3.700-1.100 9.700-.9 13.500 1.400 1.100.700.1 2.300-1 1.700Z',
  apple: 'M19 3v12.700a2.900 2.900 0 1 1-1.900-2.700V7.500L9.600 9.100v8.600a2.900 2.900 0 1 1-1.900-2.700V5.400Z',
  youtube: 'M12 2.500a9.500 9.500 0 1 0 0 19 9.500 9.500 0 0 0 0-19Zm0 3.400a6.100 6.100 0 1 1 0 12.200 6.100 6.100 0 0 1 0-12.200Zm0 1.300a4.800 4.800 0 1 0 0 9.600 4.800 4.800 0 0 0 0-9.600Zm-1.700 2.200 4.500 2.600-4.500 2.600Z',
} as const;

export const links: Array<{ label: string; href: string; icon: keyof typeof ICONS }> = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/stevenglab/', icon: 'linkedin' },
  { label: 'GitHub', href: 'https://github.com/thesubtleties', icon: 'github' },
  { label: 'Email', href: 'mailto:steven@sbtl.dev', icon: 'email' },
  { label: 'sbtl.dev', href: '/', icon: 'site' },
  { label: 'Thoughts', href: '/thoughts', icon: 'thoughts' },
];

const listen = (spotify: string, apple: string, youtube: string) =>
  [
    { place: 'Spotify', icon: 'spotify', href: `https://open.spotify.com/track/${spotify}` },
    { place: 'Apple Music', icon: 'apple', href: `https://music.apple.com/us/album/${apple}` },
    { place: 'YouTube Music', icon: 'youtube', href: `https://music.youtube.com/watch?v=${youtube}` },
  ] as const;

/** In the order they play, each in the color of its part of the story. */
export const credits = [
  { title: 'Shooting Stars', color: '#A8741F', picture: 'star', artist: 'Flume ft. Toro y Moi', listen: listen('6Pt5ky10RuJCMwAQi8xJFy', '1657329002?i=1657329014', 'ZLcXIrTwPUM') },
  { title: 'Glorious', color: '#7D2F54', picture: 'city', artist: 'Macklemore ft. Skylar Grey', listen: listen('3HVr6jTVwBHBa2flM0eURR', '1272352116?i=1272352851', '7OrLroFa0AI') },
  { title: 'Pink Skies', color: '#A85A6A', picture: 'sunset', artist: 'Zach Bryan ft. Watchhouse', listen: listen('2K46B3hmaeTsoMrGU6ieA9', '1819829616?i=1819830235', 'AAWXS7g1o90') },
  { title: 'Parachute', color: '#3F5E48', picture: 'cat', artist: 'Paul Kalkbrenner', listen: listen('3NgAAoUZPkxL5mpvUI7Rl5', '1522733944?i=1522734996', 'u-d-ePJ54o0') },
  { title: 'CHANT', color: '#2F5E92', picture: 'umbrella', artist: 'Macklemore ft. Tones And I', listen: listen('5BgeAX4HuZdcuCqmu4pIMM', '1668005390?i=1668005392', 'MLuDL-TlJgg') },
];
