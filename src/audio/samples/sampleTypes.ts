import type { MidiNote } from '@/domain/music/notes';

/** A recording of one note of an instrument. */
export type Recording = {
  /** The note the recording was made at. */
  readonly midi: MidiNote;
  readonly asset: number;
};

/** The recordings of an instrument, and how they are played. */
export type InstrumentSamples = {
  readonly recordings: readonly Recording[];
  /** The silence at the start of each recording, skipped so a note sounds on its step. */
  readonly skipSeconds: number;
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
