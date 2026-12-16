import type { MidiNote } from '@/domain/music/notes';
import type { PatternStep } from '@/domain/playback/stepping';
import { DEFAULT_VELOCITY } from '@/domain/song/defaults';
import type { ChannelId, PatternName } from '@/domain/song/ids';
import { stepCount, VELOCITY_RANGE, type Steps } from '@/domain/song/limits';
import type { Note, Pattern, Song } from '@/domain/song/types';
import { INSTRUMENTS } from '@/domain/sounds/catalog';

import { withPattern } from './patternEdits';

/** An instrument channel's notes in one pattern. */
export type NoteTrack = {
  readonly pattern: PatternName;
  readonly channelId: ChannelId;
};

/** The velocity lane moves in steps of 5%, as in the web studio: twenty to the full range. */
const VELOCITY_STEPS = 20;

/** The note sounding on a step at a pitch, if any: one that starts there or is held over it. */
export const noteAt = (notes: readonly Note[], step: Steps, midi: MidiNote): Note | undefined =>
  notes.find((note) => note.midi === midi && step >= note.step && step < note.step + note.length);

export type NoteReplacement = NoteTrack & {
  /** Notes taken out, as the same objects the pattern holds. */
  readonly remove: readonly Note[];
  readonly add: readonly Note[];
};

/**
 * Takes notes out and puts notes in, as one edit: drawing adds, deleting removes, and moving or
 * stretching does both. A note put in replaces any other note of its pitch that it overlaps, as
 * when a drag ends in the web studio, so a drag should call this once, on release, with the notes
 * as they were when it began as `remove`.
 *
 * The same song comes back when nothing changes: a note put back as it was is left in place, and
 * an edit whose `remove` names a note the track no longer holds, because another edit replaced
 * it meanwhile, is refused rather than leaving the old note beside the new one.
 */
export const replaceNotes = (
  song: Song,
  { pattern, channelId, remove, add }: NoteReplacement,
): Song =>
  withNotes(song, { pattern, channelId }, (notes) => {
    const taken = remove.filter((note) => !add.some((added) => isSameNote(added, note)));
    const put = add.filter((added) => !remove.some((note) => isSameNote(added, note)));
    if (taken.length === 0 && put.length === 0) return notes;
    if (!taken.every((note) => notes.includes(note))) return notes;
    const kept = notes.filter(
      (note) => !taken.includes(note) && !put.some((added) => overlaps(note, added)),
    );
    return [...kept, ...put];
  });

export type VelocityEdit = NoteTrack & {
  readonly step: Steps;
  readonly velocity: number;
};

/**
 * Sets how hard the notes starting on a step are played, as the web studio's velocity lane does:
 * every note there at once, rounded to 5% and kept within VELOCITY_RANGE.
 */
export const setVelocityAt = (song: Song, { step, velocity, ...track }: VelocityEdit): Song => {
  if (Number.isNaN(velocity)) return song;
  // Dividing, rather than multiplying by 0.05, keeps values such as 0.85 exact.
  const rounded = Math.round(velocity * VELOCITY_STEPS) / VELOCITY_STEPS;
  const value = Math.min(VELOCITY_RANGE.max, Math.max(VELOCITY_RANGE.min, rounded));
  return withNotes(song, track, (notes) =>
    notes.some((note) => note.step === step && note.velocity !== value)
      ? notes.map((note) => (note.step === step ? { ...note, velocity: value } : note))
      : notes,
  );
};

/** When there is nothing to move, 'moved' comes with the same song it was given. */
export type TransposeResult =
  | { readonly status: 'moved'; readonly song: Song }
  /** Some note would leave the instrument's range, so nothing moved, as in the web studio. */
  | { readonly status: 'out-of-range' };

export type Transposition = NoteTrack & {
  readonly semitones: number;
};

/** Moves every note of the track up or down, unless one would leave the instrument's range. */
export const transposeNotes = (
  song: Song,
  { semitones, ...track }: Transposition,
): TransposeResult => {
  const channel = song.channels.find((candidate) => candidate.id === track.channelId);
  const pattern = song.patterns.find((candidate) => candidate.name === track.pattern);
  // Nothing to move: no such instrument channel or pattern.
  if (channel?.kind !== 'instrument' || pattern === undefined) return { status: 'moved', song };

  const { lowest, highest } = INSTRUMENTS[channel.sound];
  const notes = pattern.notes[channel.id] ?? [];
  const fits = notes.every(
    (note) => note.midi + semitones >= lowest && note.midi + semitones <= highest,
  );
  if (!fits) return { status: 'out-of-range' };
  if (semitones === 0 || notes.length === 0) return { status: 'moved', song };
  return {
    status: 'moved',
    song: withNotes(song, track, (current) =>
      current.map((note) => ({ ...note, midi: note.midi + semitones })),
    ),
  };
};

/** Takes every note of the track out. */
export const clearNotes = (song: Song, track: NoteTrack): Song =>
  withNotes(song, track, (notes) => (notes.length === 0 ? notes : []));

/** The same note, or one just like it. */
/** A note played now on an instrument: where it goes, and its pitch. */
export type NotePlace = PatternStep & {
  readonly channelId: ChannelId;
  readonly midi: MidiNote;
};

/**
 * Records a note played now, one step long, as the web studio records the computer keyboard. A
 * note of that pitch already sounding on the step stays as it is, held over it or not, so playing
 * along never cuts a long note short; a step past the pattern records nothing.
 */
export const recordNote = (song: Song, { patternName, step, channelId, midi }: NotePlace): Song =>
  withPattern(song, patternName, (pattern) => {
    const notes = pattern.notes[channelId];
    const isOutside = step < 0 || step >= stepCount(pattern.bars);
    if (notes === undefined || isOutside || noteAt(notes, step, midi) !== undefined) return pattern;
    const recorded: Note = { step, length: 1, midi, velocity: DEFAULT_VELOCITY };
    return { ...pattern, notes: { ...pattern.notes, [channelId]: [...notes, recorded] } };
  });

const isSameNote = (note: Note, other: Note): boolean =>
  note === other ||
  (note.step === other.step &&
    note.length === other.length &&
    note.midi === other.midi &&
    note.velocity === other.velocity);

/** Two notes of one pitch that sound at the same time. */
const overlaps = (note: Note, other: Note): boolean =>
  note.midi === other.midi &&
  note.step < other.step + other.length &&
  other.step < note.step + note.length;

/**
 * The song with one track's notes changed. The same song comes back when the change returns the
 * same notes, or when the pattern has no notes for that channel.
 */
const withNotes = (
  song: Song,
  { pattern, channelId }: NoteTrack,
  change: (notes: readonly Note[]) => readonly Note[],
): Song =>
  withPattern(song, pattern, (current): Pattern => {
    const notes = current.notes[channelId];
    if (notes === undefined) return current;
    const changed = change(notes);
    if (changed === notes) return current;
    return { ...current, notes: { ...current.notes, [channelId]: changed } };
  });
