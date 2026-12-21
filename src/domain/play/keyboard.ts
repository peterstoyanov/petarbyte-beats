import { isWhiteKey } from '@/domain/classics/keyGame';
import type { MidiNote } from '@/domain/music/notes';

/** A black key is this share of a white key's width, and this share of its length, as on a piano. */
const BLACK_WIDTH_SHARE = 0.62;
const BLACK_LENGTH_SHARE = 0.6;
const OCTAVE = 12;
const WHITES_PER_OCTAVE = 7;

/** One key of the play screen's piano and where it lies, in points from the keyboard's corner. */
export type KeyPlace = {
  readonly midi: MidiNote;
  readonly isBlack: boolean;
  readonly x: number;
  readonly width: number;
  readonly height: number;
};

/** The keys shown, the white ones first: a black key lies over two whites and is drawn after them. */
export type KeyboardLayout = {
  readonly keys: readonly KeyPlace[];
  readonly width: number;
  readonly height: number;
};

type KeyboardSpec = {
  /** The lowest key shown, a white one. */
  readonly lowest: MidiNote;
  readonly whiteCount: number;
  readonly width: number;
  readonly height: number;
};

/**
 * Lays out a piano of `whiteCount` white keys from `lowest` across the space given, with the black
 * keys between them. A black key past the last white one is left out, as it would hang off the edge.
 */
export const layOutKeyboard = ({
  lowest,
  whiteCount,
  width,
  height,
}: KeyboardSpec): KeyboardLayout => {
  const whiteWidth = width / whiteCount;
  const blackWidth = whiteWidth * BLACK_WIDTH_SHARE;
  const whites: KeyPlace[] = [];
  const blacks: KeyPlace[] = [];
  let midi = lowest;
  while (whites.length < whiteCount) {
    if (isWhiteKey(midi)) {
      whites.push({
        midi,
        isBlack: false,
        x: whites.length * whiteWidth,
        width: whiteWidth,
        height,
      });
    } else if (whites.length > 0) {
      blacks.push({
        midi,
        isBlack: true,
        x: whites.length * whiteWidth - blackWidth / 2,
        width: blackWidth,
        height: height * BLACK_LENGTH_SHARE,
      });
    }
    midi++;
  }
  return { keys: [...whites, ...blacks], width, height };
};

/**
 * The key under a point, or undefined off the keys. A black key wins where it lies over a white
 * one, as a finger there presses it.
 */
export const keyAt = (layout: KeyboardLayout, x: number, y: number): MidiNote | undefined => {
  if (x < 0 || y < 0 || x >= layout.width || y >= layout.height) return undefined;
  const isOn = (key: KeyPlace) => x >= key.x && x < key.x + key.width && y < key.height;
  return (
    layout.keys.find((key) => key.isBlack && isOn(key)) ??
    layout.keys.find((key) => !key.isBlack && isOn(key))
  )?.midi;
};

/** The lowest and highest notes an instrument plays. */
export type NoteRange = {
  readonly lowest: MidiNote;
  readonly highest: MidiNote;
};

/** The white key at or just above a note. */
const whiteAtOrAbove = (midi: MidiNote): MidiNote => (isWhiteKey(midi) ? midi : midi + 1);

/** The white key at or just below a note. */
const whiteAtOrBelow = (midi: MidiNote): MidiNote => (isWhiteKey(midi) ? midi : midi - 1);

/** The white key `count` white keys below `from`, a white key. */
const whitesBelow = (from: MidiNote, count: number): MidiNote => {
  let midi = from;
  for (let left = count; left > 0;) {
    midi--;
    if (isWhiteKey(midi)) left--;
  }
  return midi;
};

/**
 * Where the keys start once moved some octaves up or down, kept so the keys shown stay inside the
 * instrument's range as far as it is wider than them. A range narrower than the keys starts at its
 * lowest note.
 */
export const shiftKeys = (
  lowest: MidiNote,
  octaves: number,
  whiteCount: number,
  range: NoteRange,
): MidiNote => {
  const floor = whiteAtOrAbove(range.lowest);
  const ceiling = Math.max(floor, whitesBelow(whiteAtOrBelow(range.highest), whiteCount - 1));
  return Math.min(Math.max(lowest + octaves * OCTAVE, floor), ceiling);
};

/** Where the keys start for an instrument: the C nearest its middle, so both hands have room. */
export const keysFor = (range: NoteRange, whiteCount: number): MidiNote => {
  const middle = (range.lowest + range.highest) / 2;
  const span = (whiteCount / WHITES_PER_OCTAVE) * OCTAVE;
  const startC = Math.round((middle - span / 2) / OCTAVE) * OCTAVE;
  return shiftKeys(startC, 0, whiteCount, range);
};
