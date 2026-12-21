import type { MidiNote } from '@/domain/music/notes';
import { createInstrumentChannel } from '@/domain/song/channels';
import { DEFAULT_MASTER, DEFAULT_SONG_SETTINGS, DEFAULT_VELOCITY } from '@/domain/song/defaults';
import { requireChannelId, requirePatternName } from '@/domain/song/ids';
import { STEPS_PER_BEAT, STEPS_PER_BAR } from '@/domain/song/limits';
import { longPartOf } from '@/domain/song/longPart';
import type { InstrumentChannel, Note, Song } from '@/domain/song/types';
import type { InstrumentId } from '@/domain/sounds/catalog';

/** The channel the play screen's keys play on, in the song a take becomes. */
export const KEYS_CHANNEL = requireChannelId('keys');

/** The tempo a take is written at in the studio: its steps are sixteenths at this tempo. */
export const TAKE_BPM = 120;

/** The longest take: a little over the length of a pop song, and well inside a song's patterns. */
export const LONGEST_TAKE_SECONDS = 180;

const SECONDS_PER_MINUTE = 60;

/** A note played on the keys, timed from the start of the take. */
export type PlayedNote = {
  readonly midi: MidiNote;
  readonly startSeconds: number;
  readonly seconds: number;
};

/** A take being played: the notes ended, and the keys still held, from when each went down. */
export type Take = {
  readonly notes: readonly PlayedNote[];
  readonly held: ReadonlyMap<MidiNote, number>;
};

export const EMPTY_TAKE: Take = { notes: [], held: new Map() };

/** A key went down, seconds into the take. A key already held stays held from when it went down. */
export const pressInTake = (take: Take, midi: MidiNote, atSeconds: number): Take => {
  if (take.held.has(midi)) return take;
  return { ...take, held: new Map(take.held).set(midi, atSeconds) };
};

/** A key came up: its note is kept, from when it went down until now. */
export const releaseInTake = (take: Take, midi: MidiNote, atSeconds: number): Take => {
  const startSeconds = take.held.get(midi);
  if (startSeconds === undefined) return take;
  const held = new Map(take.held);
  held.delete(midi);
  const note = { midi, startSeconds, seconds: Math.max(0, atSeconds - startSeconds) };
  return { notes: [...take.notes, note], held };
};

/** The take ended: every key still held is let go now. Its notes, in the order they started. */
export const finishTake = (take: Take, atSeconds: number): readonly PlayedNote[] =>
  [...take.held.keys()]
    .reduce((ending, midi) => releaseInTake(ending, midi, atSeconds), take)
    .notes.toSorted((a, b) => a.startSeconds - b.startSeconds);

/** The song the keys play in: one channel on the instrument picked, and nothing written yet. */
export const keysSong = (channel: InstrumentChannel): Song => ({
  bpm: TAKE_BPM,
  swing: 0,
  key: DEFAULT_SONG_SETTINGS.key,
  master: DEFAULT_MASTER,
  channels: [channel],
  patterns: [{ name: requirePatternName('take'), bars: 1, hits: {}, notes: {} }],
  arrangement: [],
});

/** The keys' channel on one of the studio's instruments. */
export const keysChannel = (instrument: InstrumentId): InstrumentChannel =>
  createInstrumentChannel(KEYS_CHANNEL, instrument);

/**
 * A take as a song for the studio: its notes on the step grid at TAKE_BPM, the first one on the
 * first step, cut into patterns of up to eight bars played in order. A note shorter than a step
 * lasts one. A note played again before it ended stops where the next one starts, as a key can
 * only sound once.
 */
export const takeSong = (channel: InstrumentChannel, played: readonly PlayedNote[]): Song => {
  const stepsPerSecond = (TAKE_BPM / SECONDS_PER_MINUTE) * STEPS_PER_BEAT;
  const first = played[0]?.startSeconds ?? 0;
  const onGrid = played.map((note): Note => ({
    step: Math.round((note.startSeconds - first) * stepsPerSecond),
    length: Math.max(1, Math.round(note.seconds * stepsPerSecond)),
    midi: note.midi,
    velocity: DEFAULT_VELOCITY,
  }));
  // Two presses of one key that land on one step are one note: the first.
  const once = onGrid.filter(
    (note, index) =>
      onGrid.findIndex((other) => other.midi === note.midi && other.step === note.step) === index,
  );
  const notes = once.map((note) => {
    const next = once.find((later) => later.midi === note.midi && later.step > note.step);
    return next === undefined
      ? note
      : { ...note, length: Math.min(note.length, next.step - note.step) };
  });
  const lastStep = Math.max(1, ...notes.map((note) => note.step + note.length));
  const bars = Math.ceil(lastStep / STEPS_PER_BAR);
  const { patterns } = longPartOf({ channelId: KEYS_CHANNEL, notes, bars });
  return {
    ...keysSong(channel),
    patterns,
    arrangement: patterns.map((pattern) => pattern.name),
  };
};
