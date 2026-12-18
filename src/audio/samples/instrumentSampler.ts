import type { AudioBuffer, AudioNode, BaseAudioContext } from 'react-native-audio-api';

import type { MidiNote } from '@/domain/music/notes';

import { attackSeconds } from './attack';
import type { InstrumentSamples, Recording, SampleLoop } from './sampleTypes';

const SEMITONES_PER_OCTAVE = 12;
/** A key tapped very briefly still sounds this long. */
const SHORTEST_KEY_SECONDS = 0.08;
/** How fast the note is silenced once the key is let go and its release has rung. */
const DAMPER_TIME_CONSTANT = 0.12;
/** The damped note has died away this long after it is silenced. */
const DAMPED_SECONDS = 1;

type DecodedRecording = {
  readonly midi: MidiNote;
  readonly sound: AudioBuffer;
  /** Where its sound starts, past the silence before it. */
  readonly attack: number;
  readonly loop: SampleLoop | undefined;
};

export type SampledNoteSpec = {
  readonly output: AudioNode;
  readonly midi: MidiNote;
  readonly time: number;
  /** How long the key is held. */
  readonly seconds: number;
  /** The channel's release, part of which rings on after the key. */
  readonly release: number;
  readonly velocity: number;
};

/**
 * An instrument played from recordings, decoded once for the context it plays in. A note between
 * two recordings plays the nearest one a little faster or slower, which an acoustic instrument
 * hides well within a few semitones.
 */
export class InstrumentSampler {
  private recordings: readonly DecodedRecording[] = [];
  private loading: Promise<void> | undefined;

  constructor(
    private readonly context: BaseAudioContext,
    private readonly samples: InstrumentSamples,
  ) {}

  get isReady(): boolean {
    return this.recordings.length > 0;
  }

  /** Decodes the recordings. Calls while it loads share the same work; after a failure, try again. */
  load(): Promise<void> {
    this.loading ??= decodeRecordings(this.context, this.samples.recordings).then(
      (recordings) => {
        this.recordings = recordings;
      },
      (error: unknown) => {
        this.loading = undefined;
        throw error;
      },
    );
    return this.loading;
  }

  /** Plays a note; silent while the recordings are not loaded yet. */
  play({ output, midi, time, seconds, release, velocity }: SampledNoteSpec): void {
    const nearest = nearestRecording(this.recordings, midi);
    if (nearest === undefined) return;

    const { level: loudness, releaseShare } = this.samples;
    const source = this.context.createBufferSource();
    const level = this.context.createGain();
    source.buffer = nearest.sound;
    if (nearest.loop !== undefined) {
      source.loop = true;
      source.loopStart = nearest.loop.start;
      source.loopEnd = nearest.loop.end;
    }
    source.playbackRate.value = 2 ** ((midi - nearest.midi) / SEMITONES_PER_OCTAVE);
    const held = seconds + release * releaseShare;
    const keyUp = time + Math.max(SHORTEST_KEY_SECONDS, held);
    level.gain.setValueAtTime(velocity * loudness, time);
    level.gain.setTargetAtTime(0, keyUp, DAMPER_TIME_CONSTANT);
    source.connect(level);
    level.connect(output);
    source.start(time, nearest.attack);
    source.stop(keyUp + DAMPED_SECONDS);
  }
}

const decodeRecordings = (
  context: BaseAudioContext,
  recordings: readonly Recording[],
): Promise<DecodedRecording[]> =>
  Promise.all(
    recordings.map(async ({ midi, asset, loop }) => {
      const sound = await context.decodeAudioData(asset);
      const attack = attackSeconds(sound.getChannelData(0), sound.sampleRate);
      return { midi, sound, attack, loop };
    }),
  );

/** The recording closest to the note. */
const nearestRecording = (
  recordings: readonly DecodedRecording[],
  midi: MidiNote,
): DecodedRecording | undefined =>
  recordings.reduce<DecodedRecording | undefined>((best, recording) => {
    if (best === undefined) return recording;
    return Math.abs(recording.midi - midi) < Math.abs(best.midi - midi) ? recording : best;
  }, undefined);
