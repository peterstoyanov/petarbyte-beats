import { pitchClassOf, type MidiNote, type PitchClass } from '@/domain/music/notes';
import { SCALES, type Key } from '@/domain/music/scales';

import type { ChordColor } from './genre';
import { mod } from './rhythm';

/** The scales of seven notes the composer writes in: each degree has a chord built of thirds. */
export const SEVEN_NOTE_SCALES = ['major', 'minor', 'dorian', 'harmonic minor'] as const;

export type SevenNoteScale = (typeof SEVEN_NOTE_SCALES)[number];

/**
 * Chords as degrees of the key, 0 the key's own chord, sharing the four bars of a section evenly:
 * one, two, four or eight of them.
 */
export type Progression = readonly [number, ...number[]];

export type ProgressionChoices = readonly [Progression, ...Progression[]];

/** The progressions a genre's sections pick from. */
export type Progressions = {
  readonly verse: ProgressionChoices;
  readonly chorus: ProgressionChoices;
  /** What leads into the chorus; the scale's own lead-ins when there are none. */
  readonly pre?: ProgressionChoices;
  /** The change of scene before the last chorus; the scale's own when there are none. */
  readonly bridge?: ProgressionChoices;
};

/** A section's notes sit in a span of the keyboard, from its low note to its high one. */
export type Register = {
  readonly low: MidiNote;
  readonly high: MidiNote;
};

/** What a chord stacks on its root, in degrees of the key: thirds, or a power chord's fifth. */
const STACKS = {
  triad: [0, 2, 4],
  seventh: [0, 2, 4, 6],
  ninth: [0, 2, 4, 6, 8],
  power: [0, 4, 7],
} as const satisfies Record<ChordColor, readonly number[]>;

/**
 * Lead-ins that pull to each scale's home chord: IV to V in major, VI to VII in minor, and the
 * major V of harmonic minor.
 */
const LEAD_INS = {
  major: [
    [3, 4],
    [1, 4],
    [5, 3, 1, 4],
  ],
  minor: [
    [5, 6],
    [3, 4, 5, 6],
    [5, 3, 6, 6],
  ],
  dorian: [
    [6, 3],
    [1, 2, 3, 3],
  ],
  'harmonic minor': [
    [5, 4],
    [3, 4],
    [3, 5, 4, 4],
  ],
} as const satisfies Record<SevenNoteScale, ProgressionChoices>;

/** Bridges that leave home for a while: each starts away from the key's own chord. */
const BRIDGES = {
  major: [
    [5, 3, 0, 4],
    [3, 4, 5, 5],
    [5, 2, 3, 4],
  ],
  minor: [
    [3, 5, 2, 6],
    [5, 6, 3, 3],
    [3, 0, 5, 6],
  ],
  dorian: [
    [3, 6, 2, 3],
    [6, 3, 1, 3],
  ],
  'harmonic minor': [
    [3, 0, 5, 4],
    [5, 3, 4, 4],
  ],
} as const satisfies Record<SevenNoteScale, ProgressionChoices>;

const DEGREES_PER_OCTAVE = 7;
const SEMITONES_PER_OCTAVE = 12;
/** How much a voicing's distance from the middle counts against it, beside how far it moves. */
const CENTRE_PULL = 0.25;

export const leadInsOf = (progressions: Progressions, scale: SevenNoteScale): ProgressionChoices =>
  progressions.pre ?? LEAD_INS[scale];

export const bridgesOf = (progressions: Progressions, scale: SevenNoteScale): ProgressionChoices =>
  progressions.bridge ?? BRIDGES[scale];

/** The semitones of a degree above the key's root, an octave higher every seven degrees. */
export const degreeSemitones = (scale: SevenNoteScale, degree: number): number =>
  (SCALES[scale][mod(degree, DEGREES_PER_OCTAVE)] ?? 0) +
  Math.floor(degree / DEGREES_PER_OCTAVE) * SEMITONES_PER_OCTAVE;

/**
 * The root on which a scale shares the most notes with a key, the key's own root when it shares
 * as many: a tune heard in A minor is sung over a song in C major, or in A dorian over B, with
 * the same notes.
 */
export const rootSharing = (scale: SevenNoteScale, key: Key): PitchClass => {
  const keyNotes = new Set(SCALES[key.scale].map((step) => pitchClassOf(key.root + step)));
  const shared = (root: number) =>
    SCALES[scale].filter((step) => keyNotes.has(pitchClassOf(root + step))).length;
  const roots = Array.from({ length: SEMITONES_PER_OCTAVE }, (_, root) => pitchClassOf(root));
  return roots.reduce((best, root) => (shared(root) > shared(best) ? root : best), key.root);
};

/** The chord on a degree, as semitones above the key's root, its own root first. */
export const chordTones = (scale: SevenNoteScale, degree: number, color: ChordColor): number[] =>
  STACKS[color].map((above) => degreeSemitones(scale, degree + above));

export type TriadQuality = 'major' | 'minor' | 'diminished' | 'augmented';

/** Whether the triad on a degree is major, minor, diminished or augmented. */
export const triadQuality = (scale: SevenNoteScale, degree: number): TriadQuality => {
  const [root = 0, third = 0, fifth = 0] = chordTones(scale, degree, 'triad');
  const isMajorThird = third - root === 4;
  const fifthSize = fifth - root;
  if (fifthSize === 6) return 'diminished';
  if (fifthSize === 8) return 'augmented';
  return isMajorThird ? 'major' : 'minor';
};

/** The chord playing at a step, as the degree it is built on. */
export const chordAt = (progression: Progression, step: number, totalSteps: number): number =>
  progression[Math.floor((step * progression.length) / totalSteps)] ?? progression[0];

/** How many steps each chord of a progression lasts. */
export const chordSpan = (progression: Progression, totalSteps: number): number =>
  totalSteps / progression.length;

/** The lowest note of a pitch class at or above a floor. */
export const lowestAbove = (pitch: number, floor: MidiNote): MidiNote =>
  floor + pitchClassOf(pitch - floor);

/**
 * The notes of a chord within a register, voiced the way a player moves between chords: of every
 * inversion that fits, the one whose notes move least from the chord before, so the voices glide
 * rather than jump, and of two as smooth, the one nearer the middle of the register, so the chords
 * do not drift up or down the keyboard. With no chord before, the one nearest the middle. A power
 * chord stays as it is, root, fifth and octave.
 */
export const voiceChord = (
  tones: readonly number[],
  keyRoot: PitchClass,
  register: Register,
  previous?: readonly MidiNote[],
): MidiNote[] => {
  const pitchClasses = tones.map((tone) => pitchClassOf(keyRoot + tone));
  const candidates = voicingsOf(tones, pitchClasses, register);
  const middle = (register.low + register.high) / 2;
  const costOf = (voicing: readonly MidiNote[]) => {
    const offCentre = Math.abs(average(voicing) - middle);
    return previous === undefined
      ? offCentre
      : movement(previous, voicing) + CENTRE_PULL * offCentre;
  };
  return candidates.reduce((best, candidate) =>
    costOf(candidate) < costOf(best) ? candidate : best,
  );
};

/** Every voicing of the chord that fits in the register; at least the root position. */
const voicingsOf = (
  tones: readonly number[],
  pitchClasses: readonly PitchClass[],
  register: Register,
): [MidiNote[], ...MidiNote[][]] => {
  const [rootClass = 0] = pitchClasses;
  const rootPosition = stacked(pitchClasses, register.low);
  if (tones.length === STACKS.power.length && isPowerChord(tones)) {
    const root = lowestAbove(rootClass, register.low);
    return [tones.map((tone) => root + tone - (tones[0] ?? 0))];
  }
  const fitting = pitchClasses.flatMap((_, inversion) => {
    const notes = stacked(rotate(pitchClasses, inversion), register.low);
    return [0, SEMITONES_PER_OCTAVE]
      .map((shift) => notes.map((note) => note + shift))
      .filter((voicing) => (voicing.at(-1) ?? 0) <= register.high);
  });
  const [first, ...rest] = fitting;
  return first === undefined ? [rootPosition] : [first, ...rest];
};

const isPowerChord = (tones: readonly number[]): boolean => {
  const [root = 0, fifth = 0, octave = 0] = tones;
  return fifth - root === 7 && octave - root === SEMITONES_PER_OCTAVE;
};

/** Pitch classes stacked upwards from the lowest note of the first at or above a floor. */
const stacked = (pitchClasses: readonly PitchClass[], floor: MidiNote): MidiNote[] => {
  const notes: MidiNote[] = [];
  for (const pitchClass of pitchClasses) {
    const below = notes.at(-1);
    notes.push(
      below === undefined ? lowestAbove(pitchClass, floor) : lowestAbove(pitchClass, below + 1),
    );
  }
  return notes;
};

const rotate = <Item>(items: readonly Item[], by: number): Item[] => [
  ...items.slice(by),
  ...items.slice(0, by),
];

/** How far the voices move from one chord to the next, in semitones in all. */
const movement = (from: readonly MidiNote[], to: readonly MidiNote[]): number => {
  if (from.length !== to.length) return Math.abs(average(from) - average(to)) * to.length;
  return to.reduce((total, note, index) => total + Math.abs(note - (from[index] ?? note)), 0);
};

const average = (notes: readonly MidiNote[]): number =>
  notes.reduce((total, note) => total + note, 0) / Math.max(1, notes.length);
