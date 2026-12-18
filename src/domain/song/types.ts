import type { MidiNote } from '@/domain/music/notes';
import type { DrumId, InstrumentId } from '@/domain/sounds/catalog';

import type { ChannelId, PatternName, RecordingName } from './ids';
import type { BarCount, Steps } from './limits';

/** One step of a drum pattern: 0 is a rest, 1 a hit and 2 a loud hit. */
export type DrumStep = 0 | 1 | 2;

export type Note = {
  /** The step the note starts on, counted from 0 at the start of its pattern. */
  readonly step: Steps;
  /** How many steps the note lasts. */
  readonly length: Steps;
  readonly midi: MidiNote;
  /** How hard the note is played, see VELOCITY_RANGE. */
  readonly velocity: number;
};

/** The mixing desk settings every channel has. */
export type Mixer = {
  readonly volume: number;
  /** From -1 (left) to 1 (right). */
  readonly pan: number;
  readonly reverb: number;
  readonly delay: number;
  /** The low-pass filter: 1 is fully open. */
  readonly cutoff: number;
  readonly resonance: number;
  /** How much the channel ducks when a kick plays. */
  readonly sidechain: number;
  readonly isMuted: boolean;
  readonly isSoloed: boolean;
};

type ChannelBase = {
  readonly id: ChannelId;
  readonly mixer: Mixer;
};

export type DrumChannel = ChannelBase & {
  readonly kind: 'drum';
  readonly sound: DrumId;
  /** Semitones up or down. */
  readonly pitch: number;
  /** How long the drum rings, as a factor of its natural length. */
  readonly decay: number;
  /**
   * A sound recorded on the phone that plays in place of the drum. The drum stays as its stand-in
   * where the recording cannot go: in MIDI, in the web studio, or when the recording is gone.
   */
  readonly recording?: RecordingName;
};

export type InstrumentChannel = ChannelBase & {
  readonly kind: 'instrument';
  readonly sound: InstrumentId;
  readonly releaseSeconds: number;
  /**
   * An instrument of your own, brought in from a file, that plays in place of this one. The
   * instrument stays as its stand-in where it cannot go, as a drum's does for its recording.
   */
  readonly recording?: RecordingName;
};

export type Channel = DrumChannel | InstrumentChannel;

/**
 * A few bars of hits and notes, keyed by channel id. Every drum channel has an entry in hits, one
 * step per step of the pattern (stepCount(bars) long). Every instrument channel has one in notes.
 */
export type Pattern = {
  readonly name: PatternName;
  readonly bars: BarCount;
  readonly hits: Readonly<Record<ChannelId, readonly DrumStep[]>>;
  readonly notes: Readonly<Record<ChannelId, readonly Note[]>>;
};

/** The master bus: overall volume, and how much of the shared reverb and delay comes back. */
export type Master = {
  readonly volume: number;
  readonly reverb: number;
  readonly delay: number;
};

export type Song = {
  readonly bpm: number;
  /** In percent, see SONG_LIMITS.swing. */
  readonly swing: number;
  /** The key as written in the code, such as "A minor". */
  readonly key: string;
  readonly master: Master;
  readonly channels: readonly Channel[];
  /** A song always has at least one pattern. */
  readonly patterns: readonly [Pattern, ...Pattern[]];
  /** Pattern names in the order they play. Empty when the song is a single loop. */
  readonly arrangement: readonly PatternName[];
};
