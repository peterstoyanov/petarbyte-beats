import type { MidiNote, PitchClass } from '@/domain/music/notes';
import { pickWeighted, type Random } from '@/domain/random/seededRandom';
import { STEPS_PER_BAR, STEPS_PER_BEAT } from '@/domain/song/limits';
import type { DrumStep, Note } from '@/domain/song/types';

import { degreeSemitones, type Register, type SevenNoteScale } from './harmony';
import { hitsOf, type Hit } from './rhythm';

/**
 * How four bars of melody grow from the first:
 * - a sentence states its idea, repeats it on the next chord, breaks it into pieces and closes;
 * - a period asks in two bars and answers in two, the answer starting as the question did;
 * - a riff plays its bar again and again, bending to each chord, as hooks of dance music do.
 */
export const MELODY_SHAPES = ['sentence', 'period', 'riff'] as const;

export type MelodyShape = (typeof MELODY_SHAPES)[number];

/** A note of a melody, as a degree of the key: 0 is the key's root, 7 the root an octave up. */
export type MelodyHit = Hit & { readonly degree: number };

type MelodySpec = {
  /** The rhythm of the first bar, which the others take after. */
  readonly rhythm: readonly DrumStep[];
  readonly shape: MelodyShape;
  readonly bars: number;
  /** The chord playing at a step, as the degree it is built on. */
  readonly chordAt: (step: number) => number;
  /** The degree the melody moves around: low for a verse, higher for a hook. */
  readonly centre: number;
  readonly random: Random;
};

const DEGREES_PER_OCTAVE = 7;
const SEMITONES_PER_OCTAVE = 12;
/** How far a melody strays from its centre, in degrees either way. */
const REACH = 5;
/** The chord's own notes, in degrees above its root. */
const CHORD_NOTES = [0, 2, 4] as const;
/**
 * How a melody moves from one note to the next, in degrees: mostly by step, sometimes by a skip
 * or by staying put, now and then by a leap.
 */
const MOVES = [
  { by: -1, weight: 3 },
  { by: 1, weight: 3 },
  { by: -2, weight: 1.5 },
  { by: 2, weight: 1.5 },
  { by: 0, weight: 1 },
  { by: -3, weight: 0.5 },
  { by: 3, weight: 0.5 },
  { by: 4, weight: 0.3 },
  { by: -4, weight: 0.3 },
] as const;
const MOVE_LIST: readonly [(typeof MOVES)[number], ...(typeof MOVES)[number][]] = MOVES;
/** A leap is a move this big or bigger, which the next note answers by a step the other way. */
const LEAP = 3;

/**
 * A melody of some bars, written in degrees of the key so it fits any key. It walks the scale
 * mostly by step and answers every leap with a step back, as singers do; on every beat it lands
 * on a note of the chord playing then, so it never fights the harmony; and its last note is the
 * root of the last chord, so the phrase comes to rest.
 */
export const composeMelody = (spec: MelodySpec): MelodyHit[] => {
  const hits = hitsOf(spec.rhythm);
  if (hits.length === 0) return [];
  const melody = SHAPES[spec.shape]({ ...spec, hits });
  return landOnRoot(melody, spec.chordAt);
};

type ShapeSpec = MelodySpec & { readonly hits: readonly Hit[] };

const sentence = (spec: ShapeSpec): MelodyHit[] => {
  const idea = walk(spec, spec.hits, 0, undefined);
  const firstHalf = spec.hits.filter((hit) => hit.step < STEPS_PER_BAR / 2);
  const pieces =
    firstHalf.length > 0
      ? [...firstHalf, ...firstHalf.map((hit) => ({ ...hit, step: hit.step + STEPS_PER_BAR / 2 }))]
      : spec.hits;
  return Array.from({ length: spec.bars }, (_, bar) => {
    if (bar === 0) return idea;
    if (bar === spec.bars - 1) return closing(spec, idea, bar);
    if (bar % 2 === 1) return sequenced(spec, idea, bar);
    return walk(spec, pieces, bar, idea.at(-1)?.degree);
  }).flat();
};

const period = (spec: ShapeSpec): MelodyHit[] => {
  const question = walk(spec, spec.hits, 0, undefined);
  const half = Math.max(1, Math.floor(spec.bars / 2));
  return Array.from({ length: spec.bars }, (_, bar) => {
    if (bar % half === 0) return sequenced(spec, question, bar);
    return walk(spec, spec.hits, bar, question.at(-1)?.degree);
  }).flat();
};

const riff = (spec: ShapeSpec): MelodyHit[] => {
  const hook = walk(spec, spec.hits, 0, undefined);
  return Array.from({ length: spec.bars }, (_, bar) => sequenced(spec, hook, bar, false)).flat();
};

const SHAPES = { sentence, period, riff } as const satisfies Record<
  MelodyShape,
  (spec: ShapeSpec) => MelodyHit[]
>;

/** A bar of melody walking from a degree, or starting on the chord's note nearest the centre. */
const walk = (
  spec: MelodySpec,
  hits: readonly Hit[],
  bar: number,
  from: number | undefined,
): MelodyHit[] => {
  const result: MelodyHit[] = [];
  let previous = from;
  let lastMove = 0;
  for (const hit of hits) {
    const step = hit.step + bar * STEPS_PER_BAR;
    let degree: number;
    if (previous === undefined) {
      degree = nearestChordNote(spec.centre, spec.chordAt(step), spec.centre);
    } else {
      const move =
        Math.abs(lastMove) >= LEAP
          ? -Math.sign(lastMove)
          : pickWeighted(spec.random, MOVE_LIST, (option) => option.weight).by;
      degree = clamp(previous + move, spec.centre - REACH, spec.centre + REACH);
      if (isOnBeat(step)) degree = nearestChordNote(degree, spec.chordAt(step), spec.centre);
    }
    lastMove = previous === undefined ? 0 : degree - previous;
    previous = degree;
    result.push({ step, loudness: hit.loudness, degree });
  }
  return result;
};

/**
 * A bar played again in another bar, moved by as many degrees as the chord moved, the way a
 * phrase is sequenced; on each beat it lands on the new chord.
 */
const sequenced = (
  spec: MelodySpec,
  bar: readonly MelodyHit[],
  toBar: number,
  shouldFollowChord = true,
): MelodyHit[] => {
  const fromBar = Math.floor((bar[0]?.step ?? 0) / STEPS_PER_BAR);
  const offset = (toBar - fromBar) * STEPS_PER_BAR;
  const chordMove = spec.chordAt(offset + (bar[0]?.step ?? 0)) - spec.chordAt(bar[0]?.step ?? 0);
  const shift = shouldFollowChord ? closestOctaveMove(chordMove) : 0;
  return bar.map((hit) => {
    const step = hit.step + offset;
    const moved = clamp(hit.degree + shift, spec.centre - REACH, spec.centre + REACH);
    const degree = isOnBeat(step)
      ? nearestChordNote(moved, spec.chordAt(step), spec.centre)
      : moved;
    return { ...hit, step, degree };
  });
};

/** The last bar: the idea's opening, then a long note on the root of the chord. */
const closing = (spec: MelodySpec, idea: readonly MelodyHit[], bar: number): MelodyHit[] => {
  const opening = sequenced(spec, idea, bar).filter(
    (hit) => hit.step % STEPS_PER_BAR < STEPS_PER_BAR / 2,
  );
  const lastStep = opening.at(-1)?.step ?? bar * STEPS_PER_BAR - 1;
  const restStep = Math.min(
    bar * STEPS_PER_BAR + STEPS_PER_BAR - STEPS_PER_BEAT,
    (Math.floor(lastStep / STEPS_PER_BEAT) + 1) * STEPS_PER_BEAT,
  );
  const previous = opening.at(-1)?.degree ?? spec.centre;
  return [
    ...opening,
    {
      step: restStep,
      loudness: 2,
      degree: nearestChordNote(previous, spec.chordAt(restStep), previous, [0]),
    },
  ];
};

/** The melody with its last note on the root of the chord it ends on. */
const landOnRoot = (melody: MelodyHit[], chordAt: (step: number) => number): MelodyHit[] => {
  const last = melody.at(-1);
  if (last === undefined) return melody;
  const degree = nearestChordNote(last.degree, chordAt(last.step), last.degree, [0]);
  return [...melody.slice(0, -1), { ...last, degree }];
};

/**
 * The note of a chord nearest a degree, the one nearer the centre when two are as near. The chord
 * notes are its root, third and fifth unless given.
 */
export const nearestChordNote = (
  degree: number,
  chord: number,
  centre: number,
  notes: readonly number[] = CHORD_NOTES,
): number => {
  const candidates = notes.flatMap((above) =>
    [-2, -1, 0, 1, 2].map((octave) => chord + above + octave * DEGREES_PER_OCTAVE),
  );
  return candidates.reduce((best, candidate) => {
    const distance = Math.abs(candidate - degree);
    const bestDistance = Math.abs(best - degree);
    if (distance !== bestDistance) return distance < bestDistance ? candidate : best;
    return Math.abs(candidate - centre) < Math.abs(best - centre) ? candidate : best;
  });
};

type NotesSpec = {
  readonly melody: readonly MelodyHit[];
  readonly scale: SevenNoteScale;
  readonly keyRoot: PitchClass;
  readonly register: Register;
  /** The longest a note lasts, in steps. */
  readonly hold: number;
  /** Where the section ends, which no note rings past. */
  readonly end: number;
};

const VELOCITIES = { 1: 0.72, 2: 0.9 } as const;
/** The first note of a bar is played a little harder. */
const DOWNBEAT_VELOCITIES = { 1: 0.77, 2: 0.95 } as const;
/** The note that closes a phrase may ring this many times longer than the others. */
const CLOSING_HOLD = 2;

/**
 * A melody as notes, in the octave that keeps all of it inside the register, so it keeps its
 * shape. Each note lasts until the next, and no longer than the part holds its notes.
 */
export const melodyNotes = ({ melody, scale, keyRoot, register, hold, end }: NotesSpec): Note[] => {
  const semitones = melody.map((hit) => degreeSemitones(scale, hit.degree));
  const root = rootFitting(keyRoot, semitones, register);
  return melody.map((hit, index) => {
    const next = melody[index + 1]?.step ?? end;
    const isLast = index === melody.length - 1;
    const longest = isLast ? hold * CLOSING_HOLD : hold;
    const isDownbeat = hit.step % STEPS_PER_BAR === 0;
    return {
      step: hit.step,
      length: Math.max(1, Math.min(next - hit.step, longest)),
      midi: intoRegister(root + (semitones[index] ?? 0), register),
      velocity: (isDownbeat ? DOWNBEAT_VELOCITIES : VELOCITIES)[hit.loudness],
    };
  });
};

/** The key's root in the octave that fits the most of the melody into the register. */
const rootFitting = (
  keyRoot: PitchClass,
  semitones: readonly number[],
  register: Register,
): MidiNote => {
  const lowest = Math.min(...semitones);
  const highest = Math.max(...semitones);
  const roots = Array.from({ length: 9 }, (_, octave) => keyRoot + octave * SEMITONES_PER_OCTAVE);
  const outside = (root: MidiNote) =>
    Math.max(0, register.low - (root + lowest)) + Math.max(0, root + highest - register.high);
  return roots.reduce((best, root) => (outside(root) < outside(best) ? root : best));
};

/** A note moved by octaves into the register, for the few that the melody's octave leaves out. */
const intoRegister = (midi: MidiNote, register: Register): MidiNote => {
  let note = midi;
  while (note > register.high) note -= SEMITONES_PER_OCTAVE;
  while (note < register.low) note += SEMITONES_PER_OCTAVE;
  return note;
};

/** A move of degrees taken the shorter way round the octave. */
const closestOctaveMove = (move: number): number => {
  const within = ((move % DEGREES_PER_OCTAVE) + DEGREES_PER_OCTAVE) % DEGREES_PER_OCTAVE;
  return within > DEGREES_PER_OCTAVE / 2 ? within - DEGREES_PER_OCTAVE : within;
};

const isOnBeat = (step: number): boolean => step % STEPS_PER_BEAT === 0;

const clamp = (value: number, low: number, high: number): number =>
  Math.min(high, Math.max(low, value));
