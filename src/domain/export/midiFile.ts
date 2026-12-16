import { STEPS_PER_BEAT, stepCount, type Steps } from '@/domain/song/limits';
import { playOrder } from '@/domain/song/timing';
import type { Channel, DrumStep, Pattern, Song } from '@/domain/song/types';

import { GM_DRUM_NOTES, GM_PROGRAMS } from './generalMidi';

const TICKS_PER_QUARTER = 480;
const TICKS_PER_STEP = TICKS_PER_QUARTER / STEPS_PER_BEAT;
/** General MIDI's drum channel, 10, counted from 0. */
const DRUM_CHANNEL = 9;
const MIDI_CHANNELS = 16;
const MAX_DATA_BYTE = 127;
/** How hard a drum hit and a loud hit play, as the web studio writes them. */
const DRUM_VELOCITY = { 1: 96, 2: 120 } as const satisfies Record<Exclude<DrumStep, 0>, number>;
const MICROSECONDS_PER_MINUTE = 60_000_000;
const SONG_NAME = 'PetarByte Beats';

const STATUS = { noteOff: 0x80, noteOn: 0x90, programChange: 0xc0 } as const;
const META = {
  event: 0xff,
  name: 0x03,
  tempo: 0x51,
  timeSignature: 0x58,
  endOfTrack: 0x2f,
} as const;
/** 4/4, with the metronome on quarter notes and 8 thirty-second notes to a quarter. */
const FOUR_FOUR = [4, 2, 24, 8] as const;
const HEADER_CHUNK = [0x4d, 0x54, 0x68, 0x64] as const;
const TRACK_CHUNK = [0x4d, 0x54, 0x72, 0x6b] as const;
/** A type 1 file: several tracks, played together. */
const MULTI_TRACK = 1;

/** One event of a track: when, in ticks, and its bytes. Note offs and meta events sort first. */
type TrackEvent = {
  readonly tick: number;
  readonly isNoteOn: boolean;
  readonly bytes: readonly number[];
};

/**
 * The song as a standard MIDI file, as the web studio exports it: a track for the tempo, then one
 * per channel over the whole arrangement, drums on General MIDI's drum channel with its sounds and
 * each instrument on a channel of its own with a program like its sound.
 */
export const midiFile = (song: Song, editedPatternIndex = 0): Uint8Array => {
  const parts = partsInOrder(playOrder(song, editedPatternIndex));
  const instrumentChannels = midiChannels(song.channels);
  const tracks = [
    chunkOf(TRACK_CHUNK, trackBytes(tempoTrack(song.bpm))),
    ...song.channels.map((channel) =>
      chunkOf(TRACK_CHUNK, trackBytes(channelTrack(channel, parts, instrumentChannels))),
    ),
  ];
  const header = [...uint16(MULTI_TRACK), ...uint16(tracks.length), ...uint16(TICKS_PER_QUARTER)];
  return new Uint8Array([...chunkOf(HEADER_CHUNK, header), ...tracks.flat()]);
};

/** A pattern of the arrangement, and the step it starts on in the whole song. */
type Part = {
  readonly pattern: Pattern;
  readonly start: Steps;
};

const partsInOrder = (order: readonly Pattern[]): Part[] => {
  let start = 0;
  return order.map((pattern) => {
    const part = { pattern, start };
    start += stepCount(pattern.bars);
    return part;
  });
};

/**
 * Each instrument's MIDI channel: one after another from the first, never the drum channel. Past
 * fifteen instruments the channels wrap and share a sound, as the web studio's files do.
 */
const midiChannels = (channels: readonly Channel[]): ReadonlyMap<Channel['id'], number> => {
  const instruments = channels.filter((channel) => channel.kind === 'instrument');
  return new Map(
    instruments.map((channel, index) => {
      const channelNumber = index >= DRUM_CHANNEL ? index + 1 : index;
      return [channel.id, channelNumber % MIDI_CHANNELS];
    }),
  );
};

const tempoTrack = (bpm: number): TrackEvent[] => {
  const microsecondsPerQuarter = Math.round(MICROSECONDS_PER_MINUTE / bpm);
  return [
    metaEvent(META.tempo, uint24(microsecondsPerQuarter)),
    metaEvent(META.timeSignature, FOUR_FOUR),
    metaEvent(META.name, textBytes(SONG_NAME)),
  ];
};

const channelTrack = (
  channel: Channel,
  parts: readonly Part[],
  instrumentChannels: ReadonlyMap<Channel['id'], number>,
): TrackEvent[] => {
  const named = metaEvent(META.name, textBytes(channel.id));
  if (channel.kind === 'drum') {
    return [named, ...parts.flatMap((part) => drumEvents(channel.sound, channel.id, part))];
  }
  const midiChannel = instrumentChannels.get(channel.id);
  if (midiChannel === undefined) {
    throw new Error(`No MIDI channel for the instrument ${channel.id}`);
  }
  const program = {
    tick: 0,
    isNoteOn: false,
    bytes: [STATUS.programChange | midiChannel, GM_PROGRAMS[channel.sound]],
  };
  return [named, program, ...parts.flatMap((part) => noteEvents(channel.id, midiChannel, part))];
};

const drumEvents = (
  sound: keyof typeof GM_DRUM_NOTES,
  channelId: Channel['id'],
  { pattern, start }: Part,
): TrackEvent[] => {
  const note = GM_DRUM_NOTES[sound];
  return (pattern.hits[channelId] ?? []).flatMap((hit, step) => {
    if (hit === 0) return [];
    const tick = (start + step) * TICKS_PER_STEP;
    return [
      noteOn(tick, DRUM_CHANNEL, note, DRUM_VELOCITY[hit]),
      noteOff(tick + TICKS_PER_STEP / 2, DRUM_CHANNEL, note),
    ];
  });
};

const noteEvents = (
  channelId: Channel['id'],
  midiChannel: number,
  { pattern, start }: Part,
): TrackEvent[] =>
  (pattern.notes[channelId] ?? []).flatMap((note) => [
    noteOn(
      (start + note.step) * TICKS_PER_STEP,
      midiChannel,
      note.midi,
      Math.round(note.velocity * MAX_DATA_BYTE),
    ),
    noteOff((start + note.step + note.length) * TICKS_PER_STEP, midiChannel, note.midi),
  ]);

const noteOn = (tick: number, channel: number, note: number, velocity: number): TrackEvent => ({
  tick,
  isNoteOn: true,
  bytes: [STATUS.noteOn | channel, note, velocity],
});

const noteOff = (tick: number, channel: number, note: number): TrackEvent => ({
  tick,
  isNoteOn: false,
  bytes: [STATUS.noteOff | channel, note, 0],
});

const metaEvent = (type: number, data: readonly number[]): TrackEvent => ({
  tick: 0,
  isNoteOn: false,
  bytes: [META.event, type, ...variableLength(data.length), ...data],
});

/** A track's events in time, each after the gap since the one before, then the track's end. */
const trackBytes = (events: readonly TrackEvent[]): number[] => {
  const inTime = [...events].sort(
    (event, other) => event.tick - other.tick || Number(event.isNoteOn) - Number(other.isNoteOn),
  );
  let lastTick = 0;
  const bytes = inTime.flatMap((event) => {
    const gap = event.tick - lastTick;
    lastTick = event.tick;
    return [...variableLength(gap), ...event.bytes];
  });
  return [...bytes, 0, META.event, META.endOfTrack, 0];
};

const chunkOf = (type: readonly number[], data: readonly number[]): number[] => [
  ...type,
  ...uint32(data.length),
  ...data,
];

/** A number in MIDI's variable length: seven bits a byte, every byte but the last flagged. */
export const variableLength = (value: number): number[] => {
  const bytes = [value & 0x7f];
  for (let rest = value >>> 7; rest > 0; rest >>>= 7) bytes.unshift((rest & 0x7f) | 0x80);
  return bytes;
};

const uint16 = (value: number): number[] => [(value >>> 8) & 0xff, value & 0xff];
const uint24 = (value: number): number[] => [(value >>> 16) & 0xff, ...uint16(value)];
const uint32 = (value: number): number[] => [(value >>> 24) & 0xff, ...uint24(value)];
const textBytes = (text: string): number[] => [...new TextEncoder().encode(text)];
