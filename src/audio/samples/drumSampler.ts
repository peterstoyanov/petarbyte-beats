import type { AudioBuffer, AudioNode, BaseAudioContext } from 'react-native-audio-api';

import type { DrumChannel } from '@/domain/song/types';

import { DRUM_SAMPLES } from './drumRecordings';

const SEMITONES_PER_OCTAVE = 12;
/** How fast a hit fades once its decay is up, short enough to cut it but not to click. */
const CUT_TIME_CONSTANT = 0.01;
/** A hit is cut after its decay, as a factor of its length; 1 lets it ring out. */
const FULL_DECAY = 1;

export type SampledDrumId = keyof typeof DRUM_SAMPLES;

export const isSampledDrum = (id: string): id is SampledDrumId => Object.hasOwn(DRUM_SAMPLES, id);

type SampledHitSpec = {
  readonly channel: DrumChannel;
  readonly output: AudioNode;
  readonly time: number;
  readonly velocity: number;
};

/**
 * The drums played from recordings, each decoded the first time a song asks for it. A drum is
 * tuned by its pitch, as a tape played faster or slower, and cut short by its decay, as the
 * sounds recorded on the phone are.
 */
export class DrumSampler {
  private readonly sounds = new Map<SampledDrumId, AudioBuffer>();
  private readonly loading = new Map<SampledDrumId, Promise<void>>();

  constructor(private readonly context: BaseAudioContext) {}

  /** Decodes the drums not decoded yet. One that fails keeps playing its synthesized sound. */
  async load(drums: readonly SampledDrumId[]): Promise<void> {
    await Promise.all(drums.map((drum) => this.loadOne(drum)));
  }

  /** Whether the drum's recording is ready to play in place of its synthesized sound. */
  canPlay(channel: DrumChannel): boolean {
    return isSampledDrum(channel.sound) && this.sounds.has(channel.sound);
  }

  /** Plays the drum's recording; nothing when it is not ready, which canPlay tells first. */
  play({ channel, output, time, velocity }: SampledHitSpec): void {
    if (!isSampledDrum(channel.sound)) return;
    const sound = this.sounds.get(channel.sound);
    if (sound === undefined) return;

    const rate = 2 ** (channel.pitch / SEMITONES_PER_OCTAVE);
    const source = this.context.createBufferSource();
    const level = this.context.createGain();
    source.buffer = sound;
    source.playbackRate.value = rate;
    level.gain.setValueAtTime(velocity * DRUM_SAMPLES[channel.sound].level, time);
    const length = sound.duration / rate;
    const end = time + length * Math.min(channel.decay, FULL_DECAY);
    if (channel.decay < FULL_DECAY) level.gain.setTargetAtTime(0, end, CUT_TIME_CONSTANT);
    source.connect(level);
    level.connect(output);
    source.start(time);
    source.stop(time + length);
  }

  private loadOne(drum: SampledDrumId): Promise<void> {
    if (this.sounds.has(drum)) return Promise.resolve();
    const pending =
      this.loading.get(drum) ??
      this.context.decodeAudioData(DRUM_SAMPLES[drum].asset).then(
        (sound) => {
          this.sounds.set(drum, sound);
          this.loading.delete(drum);
        },
        () => {
          this.loading.delete(drum);
        },
      );
    this.loading.set(drum, pending);
    return pending;
  }
}
