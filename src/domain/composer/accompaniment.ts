import type { MidiNote, PitchClass } from '@/domain/music/notes';
import { STEPS_PER_BEAT } from '@/domain/song/limits';
import type { DrumStep, Note } from '@/domain/song/types';

import type { ArpPart, ChordColor } from './genre';
import {
  chordSpan,
  chordTones,
  voiceChord,
  type Progression,
  type Register,
  type SevenNoteScale,
} from './harmony';
import { hitsOf, withHitInEverySpan } from './rhythm';

type VoicingSpec = {
  readonly progression: Progression;
  readonly scale: SevenNoteScale;
  readonly keyRoot: PitchClass;
  readonly color: ChordColor;
  readonly register: Register;
};

/** Each chord of a progression voiced, each led smoothly from the one before. */
export const voicings = ({
  progression,
  scale,
  keyRoot,
  color,
  register,
}: VoicingSpec): MidiNote[][] => {
  const voiced: MidiNote[][] = [];
  for (const degree of progression) {
    voiced.push(voiceChord(chordTones(scale, degree, color), keyRoot, register, voiced.at(-1)));
  }
  return voiced;
};

type ChordsSpec = {
  readonly voiced: readonly (readonly MidiNote[])[];
  /** When the chords are struck, through the section. */
  readonly rhythm: readonly DrumStep[];
  readonly hold: number;
};

const CHORD_VELOCITIES = { 1: 0.6, 2: 0.78 } as const;
const PAD_VELOCITY = 0.55;
const ARP_VELOCITY = 0.6;
/** An arpeggio's note on the beat. */
const ARP_ACCENTED_VELOCITY = 0.72;

/** The chords struck in a rhythm, each at least once, none ringing into the next. */
export const chordNotes = ({ voiced, rhythm, hold }: ChordsSpec): Note[] => {
  const total = rhythm.length;
  const span = total / Math.max(1, voiced.length);
  const hits = withHitInEverySpan(hitsOf(rhythm), span, total, 1);
  return hits.flatMap((hit, index) => {
    const chord = Math.floor(hit.step / span);
    const spanEnd = (chord + 1) * span;
    const next = hits[index + 1]?.step ?? total;
    const length = Math.max(1, Math.min(next - hit.step, hold, spanEnd - hit.step));
    return (voiced[chord] ?? []).map((midi) => ({
      step: hit.step,
      length,
      midi,
      velocity: CHORD_VELOCITIES[hit.loudness],
    }));
  });
};

/** Each chord held for as long as it lasts, soft, to fill the room behind the others. */
export const padNotes = (voiced: readonly (readonly MidiNote[])[], total: number): Note[] => {
  const span = total / Math.max(1, voiced.length);
  return voiced.flatMap((chord, index) =>
    chord.map((midi) => ({ step: index * span, length: span, midi, velocity: PAD_VELOCITY })),
  );
};

/**
 * The notes of each chord played one at a time, up, down or up and down, with the root an octave
 * up on top, accented on the beat: the arpeggio of synthwave, trance and a music box.
 */
export const arpNotes = (
  voiced: readonly (readonly MidiNote[])[],
  part: Pick<ArpPart, 'rate' | 'order'>,
  progression: Progression,
  total: number,
): Note[] => {
  const span = chordSpan(progression, total);
  return voiced.flatMap((chord, index) => {
    const order = arpOrder([...chord, (chord[0] ?? 0) + 12], part.order);
    return Array.from({ length: Math.floor(span / part.rate) }, (_, place) => {
      const step = index * span + place * part.rate;
      return {
        step,
        length: part.rate,
        midi: order[place % order.length] ?? chord[0] ?? 0,
        velocity: step % STEPS_PER_BEAT === 0 ? ARP_ACCENTED_VELOCITY : ARP_VELOCITY,
      };
    });
  });
};

const arpOrder = (notes: readonly MidiNote[], order: ArpPart['order']): MidiNote[] => {
  const up = [...notes].sort((a, b) => a - b);
  if (order === 'up') return up;
  const down = [...up].reverse();
  if (order === 'down') return down;
  return [...up, ...down.slice(1, -1)];
};
