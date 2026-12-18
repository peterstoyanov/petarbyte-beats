import type { MidiNote, PitchClass } from '@/domain/music/notes';
import type { Random } from '@/domain/random/seededRandom';
import type { DrumStep, Note } from '@/domain/song/types';

import type { BassPart } from './genre';
import {
  chordAt,
  chordSpan,
  degreeSemitones,
  lowestAbove,
  type Progression,
  type SevenNoteScale,
} from './harmony';
import { hitsOf, withHitInEverySpan } from './rhythm';

type BassSpec = {
  readonly part: BassPart;
  /** What the bass plays: the section's kick, or the bars of the bass's own rhythm. */
  readonly rhythm: readonly DrumStep[];
  readonly progression: Progression;
  readonly scale: SevenNoteScale;
  readonly keyRoot: PitchClass;
  /** The bass's lowest root. */
  readonly floor: MidiNote;
  readonly random: Random;
};

const VELOCITIES = { 1: 0.75, 2: 0.9 } as const;
const OCTAVE = 12;
/** A diatonic fifth above a chord's root, in degrees of the key. */
const FIFTH = 4;
const THIRD = 2;

/**
 * A bass line for a section. It plays under every chord, whatever its rhythm, and never rings
 * into the next one. Its notes come from each chord: the root, the root and its octave
 * in turn as disco plays it, the root and the fifth as bossa nova and reggae do, or a walk of
 * chord notes that steps into the next chord from a semitone away, as a jazz bass walks. An 808
 * leaps an octave now and then on the note before the chord changes.
 */
export const bassNotes = (spec: BassSpec): Note[] => {
  const { progression, rhythm } = spec;
  const total = rhythm.length;
  const span = chordSpan(progression, total);
  const hits = withHitInEverySpan(hitsOf(rhythm), span, total, 2);
  const rootOf = (degree: number) =>
    lowestAbove(spec.keyRoot + degreeSemitones(spec.scale, degree), spec.floor);

  return hits.map((hit, index) => {
    const spanStart = Math.floor(hit.step / span) * span;
    const spanEnd = spanStart + span;
    const inSpan = hits.filter((other) => other.step >= spanStart && other.step < spanEnd);
    const place = inSpan.indexOf(hit);
    const isLastInSpan = place === inSpan.length - 1 && inSpan.length > 1;
    const degree = chordAt(progression, hit.step, total);
    const next = hits[index + 1]?.step ?? total;
    const nextRoot = rootOf(chordAt(progression, spanEnd % total, total));
    const midi = lineNote({
      spec,
      degree,
      root: rootOf(degree),
      place,
      isLastInSpan,
      nextRoot,
    });
    return {
      step: hit.step,
      length: Math.max(1, Math.min(next - hit.step, spec.part.hold, spanEnd - hit.step)),
      midi,
      velocity: VELOCITIES[hit.loudness],
    };
  });
};

type LineSpec = {
  readonly spec: BassSpec;
  readonly degree: number;
  readonly root: MidiNote;
  /** Which hit of the chord this is, from 0. */
  readonly place: number;
  readonly isLastInSpan: boolean;
  readonly nextRoot: MidiNote;
};

const lineNote = ({ spec, degree, root, place, isLastInSpan, nextRoot }: LineSpec): MidiNote => {
  const interval = (above: number) =>
    root + degreeSemitones(spec.scale, degree + above) - degreeSemitones(spec.scale, degree);
  switch (spec.part.line) {
    case 'root':
      return isLastInSpan && spec.random() < (spec.part.leaps ?? 0) ? root + OCTAVE : root;
    case 'octave':
      return place % 2 === 0 ? root : root + OCTAVE;
    case 'fifth':
      return place % 2 === 0 ? root : interval(FIFTH);
    case 'walk':
      if (place === 0) return root;
      if (isLastInSpan) return nextRoot + (nextRoot - 1 >= spec.floor ? -1 : 1);
      return interval(place % 2 === 1 ? THIRD : FIFTH);
  }
};
