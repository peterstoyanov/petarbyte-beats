import type { Locale } from '@/domain/i18n/locales';

import { keySignatureAlter } from './keySignature';
import {
  melodyTicks,
  pickupTicksOf,
  readMelody,
  soundingNotes,
  TICKS_PER_QUARTER,
  type MelodyNote,
  type SoundingNote,
} from './melody';
import { THEME_SOURCES, type KeySignature, type ThemeSource } from './themes';
import { composerShort, workTitleIn } from './themeWords';

/** A theme read and ready: its notes as written and as they sound, and how hard it is. */
export type ClassicTheme = ThemeSource & {
  readonly melody: readonly MelodyNote[];
  /** The length of the bar before the first full one, in ticks: 0 when there is none. */
  readonly pickupTicks: number;
  readonly sounding: readonly SoundingNote[];
  /** Higher is harder: more notes, a wider range, quicker notes, more accidentals. */
  readonly difficulty: number;
  /** How long it plays, in seconds. */
  readonly seconds: number;
};

/** The levels, slowest and easiest first, each named for a tempo marking. */
export const LEVEL_NAMES = ['Adagio', 'Andante', 'Moderato', 'Allegro', 'Presto'] as const;

/** Stars earned in a level that open the next one: three themes with every star, or more with some. */
export const STARS_TO_OPEN_NEXT = 12;

export type Level = {
  readonly index: number;
  readonly name: (typeof LEVEL_NAMES)[number];
  readonly themes: readonly ClassicTheme[];
};

const SECONDS_PER_MINUTE = 60;

/** How much each thing that makes a theme harder counts. */
const WEIGHTS = {
  note: 0.5,
  semitoneOfRange: 0.6,
  accidental: 1.5,
  quickNote: 1,
  dottedNote: 0.8,
  tie: 0.5,
  notePerSecond: 2,
} as const;

/** The value of a note from which it counts as quick: a sixteenth or shorter. */
const QUICK_VALUE = 16;

/** The theme's notes, read, and how hard they are to play. */
export const readTheme = (source: ThemeSource): ClassicTheme => {
  const melody = readMelody(source);
  const sounding = soundingNotes(melody);
  const seconds = (melodyTicks(melody) / TICKS_PER_QUARTER) * (SECONDS_PER_MINUTE / source.bpm);
  return {
    ...source,
    melody,
    pickupTicks: pickupTicksOf(source.pickup),
    sounding,
    seconds,
    difficulty: difficultyOf(melody, sounding, source.key, seconds),
  };
};

const difficultyOf = (
  melody: readonly MelodyNote[],
  sounding: readonly SoundingNote[],
  key: KeySignature,
  seconds: number,
): number => {
  const midis = sounding.map((note) => note.midi);
  const range = Math.max(...midis) - Math.min(...midis);
  const notes = melody.filter((note) => note.pitch !== undefined);
  const accidentals = notes.filter(
    (note) =>
      note.pitch !== undefined && note.pitch.alter !== keySignatureAlter(key, note.pitch.letter),
  ).length;
  const quick = notes.filter((note) => note.value >= QUICK_VALUE).length;
  const dotted = notes.filter((note) => note.dots > 0).length;
  const ties = notes.filter((note) => note.isTied).length;
  return (
    sounding.length * WEIGHTS.note +
    range * WEIGHTS.semitoneOfRange +
    accidentals * WEIGHTS.accidental +
    quick * WEIGHTS.quickNote +
    dotted * WEIGHTS.dottedNote +
    ties * WEIGHTS.tie +
    (sounding.length / seconds) * WEIGHTS.notePerSecond
  );
};

/** Every theme, read, in the order of the list in themes.ts. */
export const THEMES: readonly ClassicTheme[] = THEME_SOURCES.map(readTheme);

/** The themes from easiest to hardest, cut into the five levels. */
export const LEVELS: readonly Level[] = (() => {
  const byDifficulty = [...THEMES].sort((a, b) => a.difficulty - b.difficulty);
  const perLevel = Math.floor(byDifficulty.length / LEVEL_NAMES.length);
  return LEVEL_NAMES.map((name, index) => ({
    index,
    name,
    // The last level takes the themes left over when they do not divide evenly.
    themes: byDifficulty.slice(
      index * perLevel,
      index === LEVEL_NAMES.length - 1 ? undefined : (index + 1) * perLevel,
    ),
  }));
})();

/** The theme with this id, or undefined, as for an id taken from a link. */
export const findTheme = (id: string): ClassicTheme | undefined =>
  THEMES.find((theme) => theme.id === id);

/** The level a theme is in. */
export const levelOf = (theme: ClassicTheme): Level | undefined =>
  LEVELS.find((level) => level.themes.includes(theme));

/** The name of a composer, short, as on a card: "Beethoven". */
export const composerOf = (theme: ThemeSource, locale: Locale): string =>
  composerShort(theme.composer, locale);

/** The work, with its nickname when it has one: "Symphony No. 3 in E-flat major, Eroica". */
export const workTitle = (theme: ThemeSource, locale: Locale): string => workTitleIn(theme, locale);
