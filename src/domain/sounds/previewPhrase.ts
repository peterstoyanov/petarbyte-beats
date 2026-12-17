import { pitchClassOf, type MidiNote } from '@/domain/music/notes';
import { parseKey, SCALES } from '@/domain/music/scales';

import { INSTRUMENTS, soundGroup, type InstrumentId } from './catalog';

/** One note of a phrase that shows what a sound is like, and when it starts. */
export type PhraseNote = {
  readonly midi: MidiNote;
  readonly delaySeconds: number;
};

/** Where a phrase starts: low for a bass, in the middle for the rest. */
const PHRASE_FLOOR = { bass: 36, other: 60 } as const;
/** The root, third and fifth of the key, then the root an octave up, as semitones over the root. */
const MAJOR_PHRASE = [0, 4, 7, 12] as const;
const MINOR_PHRASE = [0, 3, 7, 12] as const;
const SEMITONES_PER_OCTAVE = 12;
/** Quick enough to hear as one gesture, slow enough to hear each note. */
const GAP_MILLISECONDS = 140;
const MILLISECONDS_PER_SECOND = 1000;

/**
 * A short climb up the song's key, played on a sound before it is picked: its root, third and
 * fifth, then the root an octave up. A song with no key that reads climbs C major.
 */
export const previewPhrase = (sound: InstrumentId, songKey: string): PhraseNote[] => {
  const key = parseKey(songKey);
  const isMinor = key !== undefined && hasMinorThird(SCALES[key.scale]);
  const { lowest, highest } = INSTRUMENTS[sound];
  const floor = Math.max(
    lowest,
    soundGroup(sound) === 'Bass' ? PHRASE_FLOOR.bass : PHRASE_FLOOR.other,
  );
  const root = floor + pitchClassOf((key?.root ?? 0) - floor);
  // The climb fits below the top of the sound's range.
  const start = root + MINOR_PHRASE[3] > highest ? root - SEMITONES_PER_OCTAVE : root;
  return (isMinor ? MINOR_PHRASE : MAJOR_PHRASE).map((above, index) => ({
    midi: start + above,
    delaySeconds: (index * GAP_MILLISECONDS) / MILLISECONDS_PER_SECOND,
  }));
};

/** Whether a scale's third is the minor one: a dorian or a blues one climbs as a minor key. */
const hasMinorThird = (scale: readonly number[]): boolean =>
  scale.includes(MINOR_PHRASE[1]) && !scale.includes(MAJOR_PHRASE[1]);
