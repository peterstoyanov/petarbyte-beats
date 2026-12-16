import type { ChordShape } from '@/domain/music/chords';
import { chordNotes, snapToKey } from '@/domain/music/chords';
import type { MidiNote } from '@/domain/music/notes';
import type { Key } from '@/domain/music/scales';
import type { Steps } from '@/domain/song/limits';
import type { Note } from '@/domain/song/types';

/** How hard a drawn note plays, as in the web studio. */
export const DRAWN_VELOCITY = 0.8;
/** The right edge of a note, where a drag stretches it, is at least this wide in points... */
const MIN_EDGE_WIDTH = 8;
/** ...and at most this wide, or about half a step on narrow steps. */
const MAX_EDGE_WIDTH = 14;
const EDGE_SHARE_OF_STEP = 0.45;

/** The notes an instrument can play, from its lowest to its highest. */
export type NoteRange = {
  readonly lowest: MidiNote;
  readonly highest: MidiNote;
};

/** How the piano roll draws: its Draw menu, its snap to scale, and the song's key. */
export type DrawSettings = {
  readonly shape: ChordShape;
  readonly snapsToKey: boolean;
  readonly key: Key | undefined;
};

type DrawSpec = DrawSettings & {
  readonly step: Steps;
  readonly midi: MidiNote;
  /** How many steps a drawn note lasts: the Length menu, or the last length used. */
  readonly length: Steps;
  /** The steps in the pattern, so a note does not run past its end. */
  readonly steps: Steps;
  readonly range: NoteRange;
};

/**
 * The notes one tap on an empty spot draws: a note or a chord, its root snapped to the key if
 * snapping is on, the notes the instrument cannot play left out, and no note running past the end
 * of the pattern.
 */
export const drawnNotes = ({ step, midi, length, steps, range, ...settings }: DrawSpec): Note[] => {
  const root = settings.snapsToKey ? snapToKey(midi, settings.key) : midi;
  const fitted = Math.min(length, steps - step);
  // A tap past the end of the pattern, or a length that is not a number, draws nothing.
  if (!(fitted >= 1)) return [];
  return chordNotes({ ...settings, root })
    .filter((pitch) => pitch >= range.lowest && pitch <= range.highest)
    .map((pitch) => ({ step, length: fitted, midi: pitch, velocity: DRAWN_VELOCITY }));
};

/** Whether a touch at x, in points from the start of the pattern, is on a note's right edge. */
export const isOnRightEdge = (note: Note, x: number, stepWidth: number): boolean => {
  const edge = Math.max(MIN_EDGE_WIDTH, Math.min(MAX_EDGE_WIDTH, stepWidth * EDGE_SHARE_OF_STEP));
  return (note.step + note.length) * stepWidth - x < edge;
};

/**
 * The notes that move with a grabbed one: with a chord in the Draw menu, every note that starts
 * and ends with it, so a chord moves as one; with single notes, none.
 */
export const chordMates = (notes: readonly Note[], grabbed: Note, shape: ChordShape): Note[] =>
  shape === 'note'
    ? []
    : notes.filter(
        (note) => note !== grabbed && note.step === grabbed.step && note.length === grabbed.length,
      );

type StretchSpec = {
  /** The notes being dragged as they are now, the grabbed one first. */
  readonly group: readonly Note[];
  /** The step under the finger now. */
  readonly step: Steps;
  readonly steps: Steps;
};

/** The notes stretched to end on the step under the finger: at least one step, at most to the end. */
export const stretchNotes = ({ group, step, steps }: StretchSpec): Note[] => {
  const [grabbed] = group;
  if (grabbed === undefined) return [];
  const length = Math.min(steps - grabbed.step, Math.max(1, step - grabbed.step + 1));
  return group.map((note) => ({ ...note, length }));
};

type MoveSpec = StretchSpec & {
  /** The pitch under the finger now, already snapped to the key if snapping is on. */
  readonly midi: MidiNote;
  /** How far into the grabbed note, in steps, the finger took hold of it. */
  readonly grabOffset: Steps;
  readonly range: NoteRange;
};

/**
 * The notes moved with the finger, keeping where it took hold of the grabbed one. They all start
 * on the grabbed note's new step, as in the web studio, and keep their spacing in pitch, the
 * longest of them still ending inside the pattern. A move that would take any note out of the
 * instrument's range gives undefined, so the caller keeps the notes where they are.
 *
 * A drag works on a preview: pass the notes as they are now, and on release hand the notes as they
 * were when the drag began to replaceNotes as `remove`, with the preview as `add`.
 */
export const moveNotes = ({
  group,
  step,
  steps,
  midi,
  grabOffset,
  range,
}: MoveSpec): Note[] | undefined => {
  const [grabbed] = group;
  if (grabbed === undefined) return [];
  const longest = Math.max(...group.map((note) => note.length));
  const start = Math.min(steps - longest, Math.max(0, step - grabOffset));
  const shift = midi - grabbed.midi;
  const fits = group.every(
    (note) => note.midi + shift >= range.lowest && note.midi + shift <= range.highest,
  );
  if (!fits) return undefined;
  return group.map((note) => ({ ...note, step: start, midi: note.midi + shift }));
};
