import type { MidiNote } from '@/domain/music/notes';

/** A recording of one note of an instrument. */
export type Recording = {
  /** The note the recording was made at. */
  readonly midi: MidiNote;
  readonly asset: number;
  /** A stretch that repeats while the key is held, for a sound that sustains. */
  readonly loop?: SampleLoop;
};

/** Where a recording loops, in seconds from its start. */
export type SampleLoop = {
  readonly start: number;
  readonly end: number;
};

/** The recordings of an instrument, and how they are played. */
export type InstrumentSamples = {
  readonly recordings: readonly Recording[];
  /** Matches the recordings to the loudness of the other instruments. */
  readonly level: number;
  /** How much of the channel's release rings on after the key is let go. */
  readonly releaseShare: number;
};

/** The recording of one drum hit. */
export type DrumSample = {
  readonly asset: number;
  /** Matches the recording to the loudness of the other drums. */
  readonly level: number;
};
