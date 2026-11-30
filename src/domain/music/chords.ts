import type { MidiNote } from './notes';
import { pitchClassOf } from './notes';
import { SCALES, type Key, type ScaleName } from './scales';

/** The semitones above the root of each fixed chord shape the piano roll can draw. */
const FIXED_CHORDS = {
  major: [0, 4, 7],
  minor: [0, 3, 7],
  maj7: [0, 4, 7, 11],
  min7: [0, 3, 7, 10],
  dom7: [0, 4, 7, 10],
  sus4: [0, 5, 7],
  power: [0, 7, 12],
  octave: [0, 12],
} as const satisfies Record<string, readonly number[]>;

/**
 * What one tap in the piano roll draws, as the web studio's Draw menu: a single note, a chord
 * built from the song's key (a triad or a seventh chord), or a fixed shape.
 */
export const CHORD_SHAPES = [
  'note',
  'scale',
  'scale7',
  'major',
  'minor',
  'maj7',
  'min7',
  'dom7',
  'sus4',
  'power',
  'octave',
] as const satisfies readonly ('note' | 'scale' | 'scale7' | keyof typeof FIXED_CHORDS)[];

export type ChordShape = (typeof CHORD_SHAPES)[number];

/** The key a chord in key is built in when the song has none, as in the web studio. */
const FALLBACK_KEY: Key = { root: 0, scale: 'major' };
const SEMITONES_PER_OCTAVE = 12;
/** Snapping looks this many semitones down and up for a note of the scale. */
const SNAP_REACH = 5;

/** Whether a note belongs to the key; every note does when the song has no key. */
export const isInKey = (midi: MidiNote, key: Key | undefined): boolean =>
  key === undefined || scaleOf(key.scale).includes(degreeOffset(midi, key.root));

/** The nearest note of the key, the lower one first when two are as near, as in the web studio. */
export const snapToKey = (midi: MidiNote, key: Key | undefined): MidiNote => {
  if (isInKey(midi, key)) return midi;
  for (let distance = 1; distance <= SNAP_REACH; distance++) {
    if (isInKey(midi - distance, key)) return midi - distance;
    if (isInKey(midi + distance, key)) return midi + distance;
  }
  return midi;
};

type ChordSpec = {
  readonly shape: ChordShape;
  readonly root: MidiNote;
  readonly key: Key | undefined;
  /** Whether the piano roll snaps notes to the key, which moves a chord's root into it too. */
  readonly snapsToKey: boolean;
};

/** The notes one tap draws, root first. */
export const chordNotes = ({ shape, root, key, snapsToKey }: ChordSpec): MidiNote[] => {
  if (shape === 'note') return [root];
  if (shape === 'scale' || shape === 'scale7') {
    return chordInKey({
      root,
      key: key ?? FALLBACK_KEY,
      // Snapping follows the song's own key: with none, the root stays where it was tapped.
      snapKey: snapsToKey ? key : undefined,
      hasSeventh: shape === 'scale7',
    });
  }
  return FIXED_CHORDS[shape].map((semitones) => root + semitones);
};

type ChordInKeySpec = {
  readonly root: MidiNote;
  /** The key the chord is built in. */
  readonly key: Key;
  /** The key a root outside the scale snaps to, if snapping is on and the song has a key. */
  readonly snapKey: Key | undefined;
  readonly hasSeventh: boolean;
};

/**
 * Stacks thirds of the key on the root: every second note of its scale. A scale of fewer than
 * seven notes, such as a pentatonic one, has no thirds to stack, so its major or minor scale is
 * used instead, as in the web studio.
 */
const chordInKey = ({ root, key, snapKey, hasSeventh }: ChordInKeySpec): MidiNote[] => {
  const scale = sevenNoteScale(key);
  const degreeOf = (midi: MidiNote) => scale.indexOf(degreeOffset(midi, key.root));
  // As in the web studio, a root outside the scale that does not snap is treated as its first
  // degree.
  const start = degreeOf(root) >= 0 ? root : snapToKey(root, snapKey);
  const firstDegree = Math.max(0, degreeOf(start));
  const firstOffset = scale[firstDegree] ?? 0;
  const notes = [start];
  const lastStep = hasSeventh ? 6 : 4;
  for (let step = 2; step <= lastStep; step += 2) {
    const degree = firstDegree + step;
    const octave = Math.floor(degree / scale.length);
    const offset = scale[degree % scale.length] ?? 0;
    notes.push(start - firstOffset + offset + SEMITONES_PER_OCTAVE * octave);
  }
  return notes;
};

const sevenNoteScale = (key: Key): readonly number[] => {
  const scale = scaleOf(key.scale);
  if (scale.length >= 7) return scale;
  return /minor|blues/.test(key.scale) ? SCALES.minor : SCALES.major;
};

/** A scale's semitones, read as plain numbers. */
const scaleOf = (name: ScaleName): readonly number[] => SCALES[name];

/** How many semitones a note is above the key's root, within one octave. */
const degreeOffset = (midi: MidiNote, root: number): number => pitchClassOf(midi - root);
