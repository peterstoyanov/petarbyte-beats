import type { Alter, Letter } from './melody';
import type { KeySignature } from './themes';

/** The order sharps are added to a key signature; flats are added in the reverse order. */
export const SHARP_ORDER = ['F', 'C', 'G', 'D', 'A', 'E', 'B'] as const satisfies readonly Letter[];
export const FLAT_ORDER = ['B', 'E', 'A', 'D', 'G', 'C', 'F'] as const satisfies readonly Letter[];

/** The tonic of each major key, from seven flats to seven sharps. */
const MAJOR_TONICS = [
  'Cb',
  'Gb',
  'Db',
  'Ab',
  'Eb',
  'Bb',
  'F',
  'C',
  'G',
  'D',
  'A',
  'E',
  'B',
  'F#',
  'C#',
] as const;

/** The tonic of each minor key, from seven flats to seven sharps. */
const MINOR_TONICS = [
  'Ab',
  'Eb',
  'Bb',
  'F',
  'C',
  'G',
  'D',
  'A',
  'E',
  'B',
  'F#',
  'C#',
  'G#',
  'D#',
  'A#',
] as const;

const MOST_ACCIDENTALS = 7;

/** The letters the key signature sharpens or flattens, in the order they are written. */
export const signatureLetters = (key: KeySignature): readonly Letter[] =>
  key.fifths >= 0 ? SHARP_ORDER.slice(0, key.fifths) : FLAT_ORDER.slice(0, -key.fifths);

/** What the key signature does to a letter: sharpen it, flatten it or leave it. */
export const keySignatureAlter = (key: KeySignature, letter: Letter): Alter => {
  if (!signatureLetters(key).includes(letter)) return 0;
  return key.fifths > 0 ? 1 : -1;
};

/** The key as the studio writes it, such as "Eb major" or "F# minor". */
export const keyName = (key: KeySignature): string => {
  const tonics = key.mode === 'major' ? MAJOR_TONICS : MINOR_TONICS;
  return `${tonics[key.fifths + MOST_ACCIDENTALS] ?? 'C'} ${key.mode}`;
};

/** The key as people say it, such as "E-flat major" or "F-sharp minor". */
export const spokenKeyName = (key: KeySignature): string =>
  keyName(key)
    .replace(/^([A-G])b/, '$1-flat')
    .replace(/^([A-G])#/, '$1-sharp');
