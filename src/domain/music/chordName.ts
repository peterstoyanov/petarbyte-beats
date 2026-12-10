import { NOTE_NAMES, pitchClassOf, type MidiNote } from './notes';

const OCTAVE = 12;

/** The chords the web studio names, by the semitones of their notes above the root. */
const CHORD_NAMES: readonly (readonly [readonly number[], string])[] = [
  [[0, 4, 7], 'major'],
  [[0, 3, 7], 'minor'],
  [[0, 4, 7, 11], 'major 7th'],
  [[0, 3, 7, 10], 'minor 7th'],
  [[0, 4, 7, 10], 'dominant 7th'],
  [[0, 5, 7], 'sus4'],
  [[0, 2, 7], 'sus2'],
  [[0, 3, 6], 'diminished'],
  [[0, 7], 'power chord'],
];

/**
 * The name of a chord, as the web studio's: "A minor" for A C E, in any order and octave. A chord
 * it has no name for has none.
 */
export const chordName = (notes: readonly MidiNote[]): string | undefined => {
  const [low, high] = notes;
  if (notes.length === 2 && low !== undefined && high !== undefined && high - low === OCTAVE) {
    return `an octave of ${NOTE_NAMES[pitchClassOf(low)]}`;
  }
  const pitches = [...new Set(notes.map(pitchClassOf))];
  for (const root of pitches) {
    const shape = pitches.map((pitch) => (pitch - root + OCTAVE) % OCTAVE).sort((a, b) => a - b);
    const named = CHORD_NAMES.find(([semitones]) => semitones.join() === shape.join());
    if (named !== undefined) return `${NOTE_NAMES[root]} ${named[1]}`;
  }
  return undefined;
};
