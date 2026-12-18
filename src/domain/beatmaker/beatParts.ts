import { NOTE_NAMES, pitchClassOf, type MidiNote } from '@/domain/music/notes';
import { SCALES, type Key } from '@/domain/music/scales';
import { pickOne, randomInteger, type Random } from '@/domain/random/seededRandom';
import { fitDrumSteps } from '@/domain/song/drumSteps';
import { STEPS_PER_BAR, STEPS_PER_BEAT } from '@/domain/song/limits';
import type { DrumStep, Note } from '@/domain/song/types';
import { INSTRUMENTS } from '@/domain/sounds/catalog';

import type { BeatParts, Progression } from './beatStyles';

/** One note of the lead, as the degree of the key it plays: 0 is the key's root. */
type LeadHit = {
  readonly step: number;
  readonly degree: number;
  readonly loudness: Exclude<DrumStep, 0>;
};

/** What plays over the drums, written in degrees of the key so it fits whatever key it is in. */
export type BeatHarmony = {
  /** The key the beat is in, unless a tune is sung in another. */
  readonly key: Key;
  readonly progression: Progression;
  readonly bass: readonly DrumStep[];
  readonly chords: readonly DrumStep[];
  readonly lead: readonly LeadHit[];
};

/** The notes each part plays, in a key. */
export type PartNotes = {
  readonly bass: readonly Note[];
  readonly chords: readonly Note[];
  readonly lead: readonly Note[];
};

type HarmonySpec = {
  readonly parts: BeatParts;
  /** What the low drum plays, which a bass on the kick follows. */
  readonly kick: readonly DrumStep[];
  readonly bars: number;
  readonly random: Random;
};

/** Where each part's lowest root lies, so the bass sits under the chords and the lead over them. */
const BASS_FLOOR = 28;
const CHORD_FLOOR = 48;
const LEAD_FLOOR = 60;
/** The lead walks no further than this above its root, in degrees of the key. */
const LEAD_TOP_DEGREE = 9;
const LEAD_MOVES = [-2, -1, 1, 2] as const;
/** The degrees above a chord's own that make it: a triad, then its seventh. */
const TRIAD = [0, 2, 4] as const;
const SEVENTH = 6;
const DEGREES_PER_OCTAVE = 7;
const SEMITONES_PER_OCTAVE = 12;
const VELOCITIES = { 1: 0.65, 2: 0.9 } as const satisfies Record<Exclude<DrumStep, 0>, number>;

/**
 * Picks what plays over a beat's drums: a key, a chord progression, the bars of the chords and
 * the bass, and a lead that walks the key and lands on the chords' notes on the beat. The lead is
 * one bar played twice, so it is a hook the ear can catch.
 */
export const planHarmony = ({ parts, kick, bars, random }: HarmonySpec): BeatHarmony => {
  const key: Key = { root: randomInteger(random, 0, SEMITONES_PER_OCTAVE - 1), scale: parts.scale };
  const progression = pickOne(random, parts.progressions);
  const bass = parts.bass.rhythm === 'kick' ? [...kick] : barsOf(parts.bass.rhythm, bars, random);
  const chords = withChordChanges(barsOf(parts.chords.rhythm, bars, random), progression);
  const lead = leadOf({
    bar: fitDrumSteps(pickOne(random, parts.lead.rhythm), STEPS_PER_BAR),
    bars,
    chordAt: (step) => chordAt(progression, step, bars * STEPS_PER_BAR),
    random,
  });
  return { key, progression, bass, chords, lead };
};

/** The notes of each part in a key: the plan's own, or the key a tune was sung in. */
export const partNotes = (harmony: BeatHarmony, parts: BeatParts, key: Key): PartNotes => {
  const total = harmony.bass.length;
  const chordOf = (step: number) => chordAt(harmony.progression, step, total);
  const chordSpan = total / harmony.progression.length;
  const untilChordChanges = (step: number) => chordSpan - (step % chordSpan);
  const scale = sevenNotes(key);

  const bassHits = hitsOf(harmony.bass);
  const bass = bassHits.map((hit, index) => ({
    step: hit.step,
    length: lengthOf(hit.step, bassHits[index + 1]?.step ?? total, [
      parts.bass.hold,
      untilChordChanges(hit.step),
    ]),
    midi: lowestAbove(
      key.root + (scale[mod(chordOf(hit.step), DEGREES_PER_OCTAVE)] ?? 0),
      BASS_FLOOR,
    ),
    velocity: VELOCITIES[hit.loudness],
  }));

  const chordHits = hitsOf(harmony.chords);
  const chordRoot = lowestAbove(key.root, CHORD_FLOOR);
  const shape = parts.chords.hasSeventh ? [...TRIAD, SEVENTH] : TRIAD;
  const chords = chordHits.flatMap((hit, index) => {
    const length = lengthOf(hit.step, chordHits[index + 1]?.step ?? total, [
      parts.chords.hold,
      untilChordChanges(hit.step),
    ]);
    return shape.map((above) => ({
      step: hit.step,
      length,
      midi: degreeNote(scale, chordRoot, chordOf(hit.step) + above),
      velocity: VELOCITIES[hit.loudness],
    }));
  });

  const { lowest, highest } = INSTRUMENTS[parts.lead.sound];
  const leadRoot = lowestAbove(key.root, Math.max(lowest, LEAD_FLOOR));
  const lead = harmony.lead.map((hit, index) => ({
    step: hit.step,
    length: lengthOf(hit.step, harmony.lead[index + 1]?.step ?? total, [parts.lead.hold]),
    midi: intoRange(degreeNote(scale, leadRoot, hit.degree), lowest, highest),
    velocity: VELOCITIES[hit.loudness],
  }));

  return { bass, chords, lead };
};

/** A key as the code writes it, such as "A minor". */
export const keyName = (key: Key): string => `${NOTE_NAMES[key.root] ?? 'C'} ${key.scale}`;

/** Bars of a part: one of its rhythms, then the same or another. */
const barsOf = (
  rhythms: readonly [string, ...string[]],
  bars: number,
  random: Random,
): DrumStep[] =>
  Array.from({ length: bars }, () => fitDrumSteps(pickOne(random, rhythms), STEPS_PER_BAR)).flat();

/** The chords' steps with every change of chord struck, so no chord is skipped. */
const withChordChanges = (steps: readonly DrumStep[], progression: Progression): DrumStep[] => {
  const span = steps.length / progression.length;
  return steps.map((step, index) => (index % span === 0 && step === 0 ? 1 : step));
};

type LeadSpec = {
  readonly bar: readonly DrumStep[];
  readonly bars: number;
  readonly chordAt: (step: number) => number;
  readonly random: Random;
};

/**
 * A bar of lead walking the key by small steps, played in every bar. On the beat it moves to the
 * nearest note of the chord playing then, and its last note lands on that chord's root, so it
 * leads back to the top.
 */
const leadOf = ({ bar, bars, chordAt: chordOf, random }: LeadSpec): LeadHit[] => {
  const hits = hitsOf(bar);
  const walk: number[] = [];
  for (const hit of hits) {
    const previous = walk.at(-1);
    const degree =
      previous === undefined
        ? chordOf(hit.step) + pickOne(random, TRIAD)
        : previous + pickOne(random, LEAD_MOVES);
    walk.push(Math.min(LEAD_TOP_DEGREE, Math.max(0, degree)));
  }
  const all = Array.from({ length: bars }, (_, repeat) =>
    hits.map((hit, index) => {
      const step = hit.step + repeat * STEPS_PER_BAR;
      const degree = walk[index] ?? 0;
      const isOnBeat = step % STEPS_PER_BEAT === 0;
      return {
        step,
        degree: isOnBeat ? nearestChordNote(degree, chordOf(step), TRIAD) : degree,
        loudness: hit.loudness,
      };
    }),
  ).flat();
  const last = all.at(-1);
  if (last === undefined) return all;
  return [
    ...all.slice(0, -1),
    { ...last, degree: nearestChordNote(last.degree, chordOf(last.step), [0]) },
  ];
};

/** The chord playing at a step, as the degree of the key it is built on. */
const chordAt = (progression: Progression, step: number, total: number): number =>
  progression[Math.floor((step * progression.length) / total)] ?? progression[0];

/** The degree nearest to one given that is a note of the chord, the lower when two are as near. */
const nearestChordNote = (degree: number, chord: number, notes: readonly number[]): number => {
  const candidates = notes
    .flatMap((above) => [-1, 0, 1].map((octave) => chord + above + octave * DEGREES_PER_OCTAVE))
    .filter((candidate) => candidate >= 0 && candidate <= LEAD_TOP_DEGREE)
    .sort((a, b) => Math.abs(a - degree) - Math.abs(b - degree) || a - b);
  return candidates[0] ?? degree;
};

const hitsOf = (steps: readonly DrumStep[]) =>
  steps.flatMap((loudness, step) => (loudness === 0 ? [] : [{ step, loudness }]));

/** A note lasts until the next one, and no longer than any of its limits. */
const lengthOf = (step: number, next: number, limits: readonly number[]): number =>
  Math.max(1, Math.min(next - step, ...limits));

/** A key's scale with seven notes: a tune is only ever heard in a major or a minor one. */
const sevenNotes = (key: Key): readonly number[] => {
  const scale: readonly number[] = SCALES[key.scale];
  if (scale.length === DEGREES_PER_OCTAVE) return scale;
  return key.scale.includes('minor') || key.scale === 'blues' ? SCALES.minor : SCALES.major;
};

/** The note of a degree of the key, counted from a root, going up an octave every seven. */
const degreeNote = (scale: readonly number[], root: MidiNote, degree: number): MidiNote =>
  root +
  (scale[mod(degree, DEGREES_PER_OCTAVE)] ?? 0) +
  Math.floor(degree / DEGREES_PER_OCTAVE) * SEMITONES_PER_OCTAVE;

/** The lowest note of a pitch class at or above a floor. */
const lowestAbove = (pitch: number, floor: MidiNote): MidiNote =>
  floor + pitchClassOf(pitch - floor);

const intoRange = (midi: MidiNote, lowest: MidiNote, highest: MidiNote): MidiNote => {
  if (midi > highest) return intoRange(midi - SEMITONES_PER_OCTAVE, lowest, highest);
  if (midi < lowest) return intoRange(midi + SEMITONES_PER_OCTAVE, lowest, highest);
  return midi;
};

const mod = (value: number, divisor: number): number => ((value % divisor) + divisor) % divisor;
