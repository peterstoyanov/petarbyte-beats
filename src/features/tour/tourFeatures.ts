import { THEMES } from '@/domain/classics/classics';
import { CODE_LESSON, FIRST_LESSON, LESSONS } from '@/domain/coach/lessons';
import { GENRE_IDS } from '@/domain/composer/genres';
import { orList, type Locale } from '@/domain/i18n/locales';
import { CODE_LANGUAGE_LABELS } from '@/domain/languages/codeLanguages';
import { THEME_IDS } from '@/domain/look/themeIds';
import { DRUMS, INSTRUMENTS } from '@/domain/sounds/catalog';
import { PRESETS } from '@/presets/catalog';
import { COMPOSED_SONGS } from '@/presets/composedSongs';

import type { FeatureId, TourCounts } from './tourMessages';

/** Where a feature's Try it button takes the person: to the real thing, never to a demo of it. */
export type TourAction =
  | { readonly kind: 'record' }
  | { readonly kind: 'classics' }
  | { readonly kind: 'songs' }
  | { readonly kind: 'looks' }
  /** The tour itself, as Floppy offers it. */
  | { readonly kind: 'tour' }
  /** A built-in song in the studio, playing as it opens. */
  | { readonly kind: 'listen'; readonly presetId: string }
  /** A lesson of the coach, in a new song. */
  | { readonly kind: 'lesson'; readonly lesson: number };

export type TourFeature = {
  readonly id: FeatureId;
  readonly action: TourAction;
};

/** The song the orchestra plays in the tour: Beethoven's Ode to Joy, arranged for it. */
export const ORCHESTRA_PRESET_ID = 'ode-to-joy-orchestra';
/** A composed song that shows the whole studio at work: drums, bass, chords, a hook and a mix. */
export const STUDIO_PRESET_ID = 'neon-rooftop';
/** The empty song a lesson starts in. */
export const LESSON_PRESET_ID = 'empty';

/**
 * Everything the app does, one feature at a time, in the order the tour tells them, each one tap
 * from being tried. The words are in the tour's catalog.
 */
export const TOUR_FEATURES: readonly TourFeature[] = [
  { id: 'your-sounds', action: { kind: 'record' } },
  { id: 'your-tune', action: { kind: 'record' } },
  { id: 'video', action: { kind: 'record' } },
  { id: 'code', action: { kind: 'lesson', lesson: CODE_LESSON } },
  { id: 'coach', action: { kind: 'lesson', lesson: FIRST_LESSON } },
  { id: 'classics', action: { kind: 'classics' } },
  { id: 'orchestra', action: { kind: 'listen', presetId: ORCHESTRA_PRESET_ID } },
  { id: 'bring-in', action: { kind: 'listen', presetId: STUDIO_PRESET_ID } },
  { id: 'songs', action: { kind: 'songs' } },
  { id: 'studio', action: { kind: 'listen', presetId: STUDIO_PRESET_ID } },
  { id: 'share', action: { kind: 'listen', presetId: STUDIO_PRESET_ID } },
  { id: 'looks', action: { kind: 'looks' } },
];

/** The numbers the tour quotes, counted from what the app holds, so they never go stale. */
export const tourCounts = (locale: Locale): TourCounts => ({
  genres: GENRE_IDS.length,
  languages: orList(locale, CODE_LANGUAGE_LABELS),
  lessons: LESSONS.length,
  themes: THEMES.length,
  instruments: Object.keys(INSTRUMENTS).length,
  songs: PRESETS.length,
  composedSongs: COMPOSED_SONGS.length,
  drums: Object.keys(DRUMS).length,
  looks: THEME_IDS.length,
});
