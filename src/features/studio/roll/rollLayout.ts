import type { NoteRange } from '@/domain/editing/noteDrag';
import type { MidiNote } from '@/domain/music/notes';
import { pitchClassOf } from '@/domain/music/notes';
import type { Steps } from '@/domain/song/limits';

/** One row per pitch, tall enough to tap a note with a finger. */
export const ROLL_ROW_HEIGHT = 28;
/** The column of piano keys at the start of each row. */
export const KEYS_WIDTH = 64;

const BLACK_KEY_PITCH_CLASSES: ReadonlySet<number> = new Set([1, 3, 6, 8, 10]);

export const isBlackKey = (midi: MidiNote): boolean =>
  BLACK_KEY_PITCH_CLASSES.has(pitchClassOf(midi));

/** The pitches of a range from the top row down, highest first, as the roll shows them. */
export const pitchesFromTop = ({ lowest, highest }: NoteRange): MidiNote[] =>
  Array.from({ length: highest - lowest + 1 }, (_, row) => highest - row);

/** How far down a pitch's row starts, in points. */
export const rowTop = (midi: MidiNote, range: NoteRange): number =>
  (range.highest - midi) * ROLL_ROW_HEIGHT;

/** Where a touch landed in the roll: its step and pitch, and how far along it was, in points. */
export type RollTouch = {
  readonly step: Steps;
  readonly midi: MidiNote;
  readonly x: number;
};

type TouchSpec = {
  readonly x: number;
  readonly y: number;
  readonly stepWidth: number;
  readonly steps: Steps;
  readonly range: NoteRange;
};

/** The step and pitch under a point of the roll, kept inside the pattern and the range. */
export const touchAt = ({ x, y, stepWidth, steps, range }: TouchSpec): RollTouch => {
  const step = Math.min(steps - 1, Math.max(0, Math.floor(x / stepWidth)));
  const row = Math.floor(y / ROLL_ROW_HEIGHT);
  const midi = Math.min(range.highest, Math.max(range.lowest, range.highest - row));
  return { step, midi, x };
};
