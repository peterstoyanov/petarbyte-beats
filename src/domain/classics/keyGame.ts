import type { MidiNote } from '@/domain/music/notes';

import type { ClassicTheme } from './classics';

/** The wrong keys a theme can be played from the staff with and still earn its Read star. */
export const MAX_READ_MISTAKES = 3;

/** How far through the theme the keys have been played: the next note, and the wrong keys so far. */
export type KeyGame = {
  /** The sounding note to play next, by its place in the theme. */
  readonly next: number;
  readonly mistakes: number;
  readonly isDone: boolean;
};

export const NEW_KEY_GAME: KeyGame = { next: 0, mistakes: 0, isDone: false };

/** A key pressed: the game after it, and whether it was the note asked for. */
export type KeyPress = {
  readonly game: KeyGame;
  readonly isRight: boolean;
};

/** Plays a key: the right one moves on to the next note, any other counts as a mistake. */
export const pressKey = (game: KeyGame, theme: ClassicTheme, midi: MidiNote): KeyPress => {
  if (game.isDone) return { game, isRight: false };
  const isRight = theme.sounding[game.next]?.midi === midi;
  if (!isRight) return { game: { ...game, mistakes: game.mistakes + 1 }, isRight };
  const next = game.next + 1;
  return { game: { ...game, next, isDone: next >= theme.sounding.length }, isRight };
};

/** The note to play next, or undefined once the theme is played. */
export const nextMidi = (game: KeyGame, theme: ClassicTheme): MidiNote | undefined =>
  game.isDone ? undefined : theme.sounding[game.next]?.midi;

/** Whether a finished game played from the staff alone earns the Read star. */
export const isReadWell = (game: KeyGame): boolean =>
  game.isDone && game.mistakes <= MAX_READ_MISTAKES;

/** The written notes a sounding note is made of, to light up on the staff. */
export const writtenOf = (theme: ClassicTheme, soundingIndex: number | undefined): Set<number> =>
  new Set(soundingIndex === undefined ? [] : (theme.sounding[soundingIndex]?.written ?? []));

const WHITE_PITCH_CLASSES = new Set([0, 2, 4, 5, 7, 9, 11]);
const OCTAVE = 12;
/** Keys beyond the theme's lowest and highest notes, so a wrong guess has neighbours to land on. */
const KEYS_AROUND = 2;

export const isWhiteKey = (midi: MidiNote): boolean =>
  WHITE_PITCH_CLASSES.has(((midi % OCTAVE) + OCTAVE) % OCTAVE);

/** The keys the piano shows for a theme: its range and a little more, from a white key to a white key. */
export const keyRangeOf = (theme: ClassicTheme): { low: MidiNote; high: MidiNote } => {
  const midis = theme.sounding.map((note) => note.midi);
  let low = Math.min(...midis) - KEYS_AROUND;
  let high = Math.max(...midis) + KEYS_AROUND;
  while (!isWhiteKey(low)) low--;
  while (!isWhiteKey(high)) high++;
  return { low, high };
};
