import type { StudioPlace } from '@/domain/coach/coachCommands';

/**
 * What the person came to make, as they answer on the first screen: how much of the code and how
 * much of the music they want to see, or beats made of their own sounds for the videos they post.
 */
export const MAKER_PATHS = [
  'code-to-music',
  'music-and-code',
  'music-only',
  'code-only',
  'own-sounds',
] as const;

export type MakerPath = (typeof MAKER_PATHS)[number];

export const isMakerPath = (value: unknown): value is MakerPath =>
  MAKER_PATHS.some((path) => path === value);

/** The view a studio opens on: the code for those who came for it, the channel rack otherwise. */
export const firstStudioView = (path: MakerPath | undefined): StudioPlace =>
  path === 'code-to-music' || path === 'code-only' ? 'code' : 'rack';

/** Whether the studio offers the song as code; only those who asked for music alone go without. */
export const showsCode = (path: MakerPath | undefined): boolean => path !== 'music-only';
