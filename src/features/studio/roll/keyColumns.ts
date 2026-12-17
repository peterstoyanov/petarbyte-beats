import { stretchNotes, type NoteRange } from '@/domain/editing/noteDrag';
import { isInKey } from '@/domain/music/chords';
import type { MidiNote } from '@/domain/music/notes';
import type { Key } from '@/domain/music/scales';
import type { Steps } from '@/domain/song/limits';
import type { Note } from '@/domain/song/types';
import { spacing } from '@/theme/spacing';

import type { RollEdit } from './rollDrag';

/** The column of step numbers down the side of the grid. */
export const STEP_LABEL_WIDTH = 24;
/** A column is never narrower than this: eight fit a phone, an octave of the key. */
const NARROWEST_COLUMN = 40;
const FEWEST_COLUMNS = 5;
const MOST_COLUMNS = 12;
/** Where the window opens on an empty channel: middle C, or two octaves lower for a bass. */
const OPENING_NOTE = 60;
const OPENING_BASS_NOTE = 36;

/** The notes a column can hold: those of the key, or all twelve, from low to high. */
export const playableNotes = (
  range: NoteRange,
  key: Key | undefined,
  isChromatic: boolean,
): MidiNote[] => {
  const notes: MidiNote[] = [];
  for (let midi = range.lowest; midi <= range.highest; midi++) {
    if (isChromatic || key === undefined || isInKey(midi, key)) notes.push(midi);
  }
  return notes;
};

export type Columns = {
  readonly count: number;
  readonly width: number;
};

/**
 * How many notes fit side by side on a screen this wide, each at least 40pt, and how wide each
 * is: an octave of the key, eight notes, on a phone.
 */
export const columnsFor = (windowWidth: number): Columns => {
  const room = windowWidth - spacing.lg * 2 - STEP_LABEL_WIDTH;
  const count = Math.min(
    MOST_COLUMNS,
    Math.max(FEWEST_COLUMNS, Math.floor(room / NARROWEST_COLUMN)),
  );
  return { count, width: room / count };
};

/**
 * The notes shown, lowest first: as many as fit from the lowest asked for, or the top ones of the
 * range when it runs out above.
 */
export const shownNotes = (
  playable: readonly MidiNote[],
  lowest: MidiNote,
  count: number,
): MidiNote[] => {
  const from = playable.findIndex((midi) => midi >= lowest);
  const start = from === -1 ? playable.length : from;
  const clamped = Math.max(0, Math.min(start, playable.length - count));
  return playable.slice(clamped, clamped + count);
};

/**
 * The lowest note the window opens on: the lowest note the channel already plays, so its notes are
 * in view, or else middle C, or C2 for a bass.
 */
export const openingNote = (notes: readonly Note[], isBass: boolean): MidiNote =>
  notes.length > 0
    ? Math.min(...notes.map((note) => note.midi))
    : isBass
      ? OPENING_BASS_NOTE
      : OPENING_NOTE;

/**
 * The lowest note after moving the window up or down by all but one of its notes, so the edge
 * note stays in view as a landmark: an octave of the key at a time on a phone.
 */
export const movedWindow = (
  playable: readonly MidiNote[],
  shown: readonly MidiNote[],
  direction: 1 | -1,
): MidiNote | undefined => {
  const first = shown[0];
  if (first === undefined) return undefined;
  const index = playable.indexOf(first) + direction * Math.max(1, shown.length - 1);
  const clamped = Math.max(0, Math.min(index, playable.length - shown.length));
  return playable[clamped];
};

/** How a step of a column looks: the start of a note, a step it still sounds on, or empty. */
export type CellLook = 'start' | 'held' | 'rest';

/** The look of every step of every note, keyed by `step:midi`, so a cell finds its own at once. */
export const cellLooks = (notes: readonly Note[]): ReadonlyMap<string, CellLook> => {
  const looks = new Map<string, CellLook>();
  for (const note of notes) {
    for (let step = note.step; step < note.step + note.length; step++) {
      // A start shows over a note still held from before.
      if (step === note.step || looks.get(cellKey(step, note.midi)) !== 'start') {
        looks.set(cellKey(step, note.midi), step === note.step ? 'start' : 'held');
      }
    }
  }
  return looks;
};

export const cellKey = (step: Steps, midi: MidiNote): string => `${step}:${midi}`;

/**
 * A long press: the note of that column starting last at or before the step now ends on it, longer
 * or shorter. Undefined when no note starts there or before, or when it already ends there.
 */
export const endNoteEdit = (
  notes: readonly Note[],
  step: Steps,
  midi: MidiNote,
  steps: Steps,
): RollEdit | undefined => {
  const note = notes
    .filter((each) => each.midi === midi && each.step <= step)
    .reduce<Note | undefined>(
      (latest, each) => (latest === undefined || each.step > latest.step ? each : latest),
      undefined,
    );
  if (note === undefined || note.step + note.length - 1 === step) return undefined;
  return { remove: [note], add: stretchNotes({ group: [note], step, steps }) };
};
