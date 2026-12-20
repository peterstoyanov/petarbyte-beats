import type { Locale } from '@/domain/i18n/locales';

import type { SavedOnboarding } from '../video/clips.ts';

/** One screenshot for the stores: the screen it shows, and the line written above it. */
export type Shot = {
  readonly onboarding: SavedOnboarding;
  /** The screen it opens, as an address in the app. */
  readonly address: string;
  /** How long the screen takes to settle once opened: a song starts, a score draws. */
  readonly seconds: number;
  /** What the picture sells, in a few words, in every language the app speaks. */
  readonly headline: Readonly<Record<Locale, string>>;
};

const MUSIC_AND_CODE: SavedOnboarding = {
  path: 'music-and-code',
  helperAnswer: 'no',
  language: 'csharp',
};
const CODE_FIRST: SavedOnboarding = { ...MUSIC_AND_CODE, path: 'code-to-music' };
/** A song from the library, playing, as the start screen's "listen" opens it. */
const LISTENING = '/studio/boom-bap?start=listen';

/**
 * The store's screenshots in the order they are shown: the idea first (every beat is code), then
 * the studio, the code, the songs, the classics and the sounds of your own. The first two carry
 * the listing, as most people see no more.
 */
export const SHOTS = {
  '1-start': {
    onboarding: MUSIC_AND_CODE,
    address: '/',
    seconds: 3,
    headline: {
      en: 'Every beat is code',
      bg: 'Всеки ритъм е код',
      es: 'Cada ritmo es código',
      de: 'Jeder Beat ist Code',
    },
  },
  '2-studio': {
    onboarding: MUSIC_AND_CODE,
    address: LISTENING,
    seconds: 4,
    headline: {
      en: 'Tap a beat, hear it play',
      bg: 'Докосни ритъм и го чуй',
      es: 'Toca un ritmo y escúchalo',
      de: 'Tipp einen Beat, hör ihn',
    },
  },
  '3-code': {
    onboarding: CODE_FIRST,
    address: LISTENING,
    seconds: 4,
    headline: {
      en: 'The same song, as real code',
      bg: 'Същата песен, като истински код',
      es: 'La misma canción, en código real',
      de: 'Derselbe Song als echter Code',
    },
  },
  '4-songs': {
    onboarding: MUSIC_AND_CODE,
    address: '/songs',
    seconds: 2,
    headline: {
      en: '139 songs in 26 genres',
      bg: '139 песни в 26 жанра',
      es: '139 canciones en 26 géneros',
      de: '139 Songs in 26 Genres',
    },
  },
  '5-classics': {
    onboarding: MUSIC_AND_CODE,
    address: '/classics/beethoven-9-joy',
    seconds: 3,
    headline: {
      en: 'Learn the great symphonies',
      bg: 'Научи великите симфонии',
      es: 'Aprende las grandes sinfonías',
      de: 'Lerne die großen Sinfonien',
    },
  },
  '6-sounds': {
    onboarding: MUSIC_AND_CODE,
    address: '/record',
    seconds: 2,
    headline: {
      en: 'Make beats of your own sounds',
      bg: 'Ритми от твоите звуци',
      es: 'Ritmos con tus propios sonidos',
      de: 'Beats aus deinen Sounds',
    },
  },
} as const satisfies Readonly<Record<string, Shot>>;

export type ShotName = keyof typeof SHOTS;
