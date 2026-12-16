import { NOTE_NAMES, pitchClassOf } from '@/domain/music/notes';
import { SCALES } from '@/domain/music/scales';
import { STEPS_PER_BAR, type BarCount } from '@/domain/song/limits';
import type { Note } from '@/domain/song/types';

import type { SungNote } from './sungNotes';

/** A melody as a pattern plays it, and the key it was heard in. */
export type FittedMelody = {
  /** As the code writes a key, such as "A minor". */
  readonly key: string;
  readonly notes: readonly Note[];
};

type FitSpec = {
  readonly bpm: number;
  /** The pattern's length: the melody fills it. */
  readonly bars: BarCount;
  /** The instrument's range, which the melody is moved into by whole octaves. */
  readonly lowest: number;
  readonly highest: number;
};

/** The keys a melody is heard in: a hum is too rough to tell the modes apart. */
const KEY_SCALES = ['minor', 'major'] as const;
const SEMITONES_PER_OCTAVE = 12;
/** A melody that would take no more than this many steps at the beat's tempo fills one bar. */
const LONGEST_ONE_BAR_STEPS = STEPS_PER_BAR * 1.5;
const VELOCITY = 0.8;
/** The most octaves a melody is moved up or down. */
const MAX_OCTAVE_SHIFT = 4;
/** Less than any real difference in distance, so it only decides between keys as close. */
const TIE_BREAK = 1e-6;

/**
 * A hummed or whistled melody fitted to a beat. Its rhythm is stretched to fill one bar, played
 * as often as the pattern holds, or the whole pattern if it is longer, so it loops with the beat
 * whatever speed it was sung at. Its notes are moved to the key it is closest to, and its octave
 * into the instrument's range. Undefined when there are no notes.
 */
export const fitMelody = (
  sung: readonly SungNote[],
  { bpm, bars, lowest, highest }: FitSpec,
): FittedMelody | undefined => {
  const [first] = sung;
  if (first === undefined) return undefined;

  const end = Math.max(...sung.map((note) => note.startSeconds + note.seconds));
  const span = end - first.startSeconds;
  const patternSteps = bars * STEPS_PER_BAR;
  const stepsAtTempo = (span * bpm * 4) / 60;
  const loopSteps =
    stepsAtTempo <= LONGEST_ONE_BAR_STEPS ? Math.min(STEPS_PER_BAR, patternSteps) : patternSteps;
  const stepsPerSecond = loopSteps / span;

  const key = closestKey(sung);
  const placed = notesInLoop(
    sung.map((note) => ({
      step: Math.round((note.startSeconds - first.startSeconds) * stepsPerSecond),
      length: Math.max(1, Math.round(note.seconds * stepsPerSecond)),
      midi: nearestInKey(note.pitch, key),
    })),
    loopSteps,
  );
  const shift = octaveShift(
    placed.map((note) => note.midi),
    lowest,
    highest,
  );
  const notes = placed.map((note) => ({
    ...note,
    midi: intoRange(note.midi + shift, lowest, highest),
    velocity: VELOCITY,
  }));
  const repeats = Math.floor(patternSteps / loopSteps);
  return {
    key: `${NOTE_NAMES[key.root] ?? 'C'} ${key.scale}`,
    notes: Array.from({ length: repeats }, (_, repeat) =>
      notes.map((note) => ({ ...note, step: note.step + repeat * loopSteps })),
    ).flat(),
  };
};

type Key = { readonly root: number; readonly scale: (typeof KEY_SCALES)[number] };

/**
 * The key whose notes the melody sits closest to, each note counting as long as it lasts. Of keys
 * as close, the one whose root the melody ends on, as melodies mostly end on the root.
 */
const closestKey = (sung: readonly SungNote[]): Key => {
  const endsOn = pitchClassOf(Math.round(sung.at(-1)?.pitch ?? 0));
  let best: Key = { root: endsOn, scale: 'minor' };
  let bestCost = Number.POSITIVE_INFINITY;
  for (const scale of KEY_SCALES) {
    for (let root = 0; root < SEMITONES_PER_OCTAVE; root++) {
      const distance = sung.reduce(
        (sum, note) =>
          sum + note.seconds * Math.abs(note.pitch - nearestInKey(note.pitch, { root, scale })),
        0,
      );
      const cost = distance + (root === endsOn ? 0 : TIE_BREAK);
      if (cost < bestCost) {
        best = { root, scale };
        bestCost = cost;
      }
    }
  }
  return best;
};

/** The note of the key nearest a pitch, the lower one when two are as near. */
const nearestInKey = (pitch: number, { root, scale }: Key): number => {
  const inKey = (midi: number) =>
    SCALES[scale].some((degree) => degree === pitchClassOf(midi - root));
  const below = Math.floor(pitch);
  for (let distance = 0; distance < SEMITONES_PER_OCTAVE; distance++) {
    const candidates = [below - distance, below + 1 + distance].sort(
      (one, other) => Math.abs(pitch - one) - Math.abs(pitch - other),
    );
    const found = candidates.find(inKey);
    if (found !== undefined) return found;
  }
  return Math.round(pitch);
};

type PlacedNote = Omit<Note, 'velocity'>;

/** The notes that start within the loop, one to a step, each ending before the next begins. */
const notesInLoop = (notes: readonly PlacedNote[], loopSteps: number): PlacedNote[] => {
  const byStep = new Map<number, PlacedNote>();
  for (const note of notes) {
    const held = byStep.get(note.step);
    if (note.step < loopSteps && (held === undefined || note.length > held.length)) {
      byStep.set(note.step, note);
    }
  }
  const ordered = [...byStep.values()].sort((one, other) => one.step - other.step);
  return ordered.map((note, index) => {
    const next = ordered[index + 1]?.step ?? loopSteps;
    return { ...note, length: Math.max(1, Math.min(note.length, next - note.step)) };
  });
};

/**
 * The whole octaves that leave the fewest notes out of the range, and of those the smallest move,
 * so a melody keeps the octave it was sung in wherever the instrument can play it.
 */
const octaveShift = (midis: readonly number[], lowest: number, highest: number): number => {
  const outside = (shift: number) =>
    midis.filter((midi) => midi + shift < lowest || midi + shift > highest).length;
  let best = 0;
  for (let octaves = -MAX_OCTAVE_SHIFT; octaves <= MAX_OCTAVE_SHIFT; octaves++) {
    const shift = octaves * SEMITONES_PER_OCTAVE;
    const isFewer = outside(shift) < outside(best);
    const isAsFewAndCloser = outside(shift) === outside(best) && Math.abs(shift) < Math.abs(best);
    if (isFewer || isAsFewAndCloser) best = shift;
  }
  return best;
};

/** A note moved by octaves until it is in the range. */
const intoRange = (midi: number, lowest: number, highest: number): number => {
  let moved = midi;
  while (moved < lowest) moved += SEMITONES_PER_OCTAVE;
  while (moved > highest && moved - SEMITONES_PER_OCTAVE >= lowest) moved -= SEMITONES_PER_OCTAVE;
  return moved;
};
