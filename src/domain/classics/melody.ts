import type { MidiNote } from '@/domain/music/notes';

/** The ticks in a whole note: enough for every length down to a thirty-second, dotted twice. */
export const TICKS_PER_WHOLE = 192;
export const TICKS_PER_QUARTER = TICKS_PER_WHOLE / 4;

/** The seven letters of the staff, in order from C. */
export const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const;

export type Letter = (typeof LETTERS)[number];

const SEMITONES_OF_LETTER = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 } as const;

/** How far an accidental moves a letter, in semitones: from a double flat to a double sharp. */
const ALTERS = { bb: -2, b: -1, '': 0, '#': 1, '##': 2 } as const;

export type Alter = (typeof ALTERS)[keyof typeof ALTERS];

/** A note as it is written: its letter, its accidental and its octave, so a staff can draw it. */
export type Pitch = {
  readonly letter: Letter;
  readonly alter: Alter;
  readonly octave: number;
  readonly midi: MidiNote;
};

/** The written lengths, from the whole note down, by how many make a whole. */
export const NOTE_VALUES = [1, 2, 4, 8, 16, 32] as const;

export type NoteValue = (typeof NOTE_VALUES)[number];

/** One note or rest of a melody, placed in time. */
export type MelodyNote = {
  /** Undefined for a rest. */
  readonly pitch: Pitch | undefined;
  readonly value: NoteValue;
  readonly dots: 0 | 1 | 2;
  /** Where it starts, in ticks from the start of the melody, the pickup included. */
  readonly start: number;
  readonly ticks: number;
  /** Whether it is tied into the next note, which then sounds as part of it. */
  readonly isTied: boolean;
};

/** The length of a bar, in ticks, for a time signature such as 3/4. */
export const barTicks = ([beats, unit]: readonly [number, number]): number =>
  (beats * TICKS_PER_WHOLE) / unit;

const PITCH_PATTERN = /^([A-G])(bb|b|##|#)?(-?\d)$/;
const LENGTH_PATTERN = /^(1|2|4|8|16|32)(\.{0,2})(~?)$/;

/** The length of a written note value with its dots, in ticks. */
export const ticksOf = (value: NoteValue, dots: 0 | 1 | 2): number => {
  const plain = TICKS_PER_WHOLE / value;
  return plain + (dots >= 1 ? plain / 2 : 0) + (dots === 2 ? plain / 4 : 0);
};

/** Reads a written note such as Eb4 or F##4. */
export const readPitch = (text: string): Pitch => {
  const match = PITCH_PATTERN.exec(text);
  const [, letterText, alterText = '', octaveText] = match ?? [];
  const letter = LETTERS.find((candidate) => candidate === letterText);
  if (letter === undefined || octaveText === undefined || !isAlterText(alterText)) {
    throw new MelodyError(`"${text}" is not a note.`);
  }
  const octave = Number(octaveText);
  const alter = ALTERS[alterText];
  return { letter, alter, octave, midi: (octave + 1) * 12 + SEMITONES_OF_LETTER[letter] + alter };
};

const isAlterText = (text: string): text is keyof typeof ALTERS => Object.hasOwn(ALTERS, text);

/** A mistake in a written melody. */
export class MelodyError extends Error {}

type MelodySpec = {
  readonly notes: string;
  readonly time: readonly [number, number];
  /** The length of the bar before the first full one, written like a note length. */
  readonly pickup?: string;
};

/**
 * Reads a written melody, such as "G4/8 Eb4/4. | r/2". Checks that every bar line falls where a
 * bar ends, that ties join notes of the same pitch, and that the last bar is whole, or short by
 * exactly the pickup.
 */
export const readMelody = ({ notes, time, pickup }: MelodySpec): MelodyNote[] => {
  const bar = barTicks(time);
  const pickupTicks = pickupTicksOf(pickup);
  const melody: MelodyNote[] = [];
  let start = 0;
  for (const token of notes.split(/\s+/).filter((part) => part !== '')) {
    if (token === '|') {
      if (!isBarLine(start, bar, pickupTicks)) {
        throw new MelodyError(`The bar line after tick ${start} is not at the end of a bar.`);
      }
      continue;
    }
    const note = readNote(token, start);
    const previous = melody.at(-1);
    if (previous?.isTied === true && previous.pitch?.midi !== note.pitch?.midi) {
      throw new MelodyError(`The tie before "${token}" joins two different notes.`);
    }
    melody.push(note);
    start += note.ticks;
  }
  // As in a score, the last bar may be short by the pickup, so the two make a whole bar.
  const endsWhole = isBarLine(start, bar, pickupTicks) || (pickupTicks > 0 && start % bar === 0);
  if (melody.length === 0 || !endsWhole) throw new MelodyError('The last bar is not whole.');
  if (melody.at(-1)?.isTied === true) throw new MelodyError('The last note is tied to nothing.');
  return melody;
};

const isBarLine = (tick: number, bar: number, pickupTicks: number): boolean =>
  tick >= pickupTicks && (tick - pickupTicks) % bar === 0;

const readNote = (token: string, start: number): MelodyNote => {
  const [pitchText = '', lengthText = ''] = token.split('/');
  const { value, dots, isTied, ticks } = readLength(lengthText);
  const pitch = pitchText === 'r' ? undefined : readPitch(pitchText);
  if (pitch === undefined && isTied) throw new MelodyError(`A rest cannot be tied: "${token}".`);
  return { pitch, value, dots, start, ticks, isTied };
};

const readLength = (text: string) => {
  const [, valueText, dotText = '', tie] = LENGTH_PATTERN.exec(text) ?? [];
  const value = NOTE_VALUES.find((candidate) => String(candidate) === valueText);
  if (value === undefined) throw new MelodyError(`"${text}" is not a note length.`);
  const dots = dotText.length === 2 ? 2 : dotText.length === 1 ? 1 : 0;
  return { value, dots, isTied: tie === '~', ticks: ticksOf(value, dots) } as const;
};

/** The length of a pickup written like a note length, such as "8" or "4.", in ticks. */
export const pickupTicksOf = (pickup: string | undefined): number =>
  pickup === undefined ? 0 : readLength(pickup).ticks;

/** A note as it sounds: tied notes joined into one, rests left out. */
export type SoundingNote = {
  readonly midi: MidiNote;
  readonly start: number;
  readonly ticks: number;
  /** The written notes it is made of, by their place in the melody. */
  readonly written: readonly number[];
};

/** The notes to play, each tie joined into one longer note. */
export const soundingNotes = (melody: readonly MelodyNote[]): SoundingNote[] => {
  const sounding: SoundingNote[] = [];
  let joining: SoundingNote | undefined;
  melody.forEach((note, index) => {
    if (note.pitch === undefined) return;
    const current: SoundingNote =
      joining === undefined
        ? { midi: note.pitch.midi, start: note.start, ticks: note.ticks, written: [index] }
        : { ...joining, ticks: joining.ticks + note.ticks, written: [...joining.written, index] };
    if (note.isTied) {
      joining = current;
      return;
    }
    joining = undefined;
    sounding.push(current);
  });
  return sounding;
};

/** The length of the whole melody, in ticks. */
export const melodyTicks = (melody: readonly MelodyNote[]): number => {
  const last = melody.at(-1);
  return last === undefined ? 0 : last.start + last.ticks;
};
