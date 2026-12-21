import type { MakerPath } from '@/domain/start/makerPath';

/** The start screen's cards, besides the song in progress. */
export type StartCardKey = 'record' | 'new' | 'play' | 'songs' | 'learn' | 'classics';

/** The order a path's start screen gives its cards, the main one first, and its kind of new beat. */
export type StartLayout = {
  readonly cards: readonly StartCardKey[];
  /** Those who came for code write the empty beat rather than tap it. */
  readonly newBeat: 'tap' | 'write';
};

export const START_LAYOUTS = {
  'code-to-music': {
    cards: ['new', 'learn', 'classics', 'play', 'songs', 'record'],
    newBeat: 'write',
  },
  'music-and-code': {
    cards: ['new', 'play', 'classics', 'songs', 'record', 'learn'],
    newBeat: 'tap',
  },
  'music-only': { cards: ['new', 'play', 'songs', 'classics', 'record', 'learn'], newBeat: 'tap' },
  'code-only': { cards: ['new', 'songs', 'learn', 'classics'], newBeat: 'write' },
  'own-sounds': { cards: ['record', 'new', 'play', 'songs', 'classics'], newBeat: 'tap' },
} as const satisfies Record<MakerPath, StartLayout>;
