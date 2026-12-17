import type { BaseAudioContext } from 'react-native-audio-api';

import type { DrumChannel, Song } from '@/domain/song/types';
import type { InstrumentId } from '@/domain/sounds/catalog';

import { DrumSampler, isSampledDrum, type SampledDrumId } from './drumSampler';
import { HARP_SAMPLES } from './harpRecordings';
import { InstrumentSampler } from './instrumentSampler';
import { MARIMBA_SAMPLES } from './marimbaRecordings';
import { PIANO_SAMPLES } from './pianoRecordings';
import type { InstrumentSamples } from './sampleTypes';
import { UPRIGHT_SAMPLES } from './uprightRecordings';
import { VIBES_SAMPLES } from './vibesRecordings';

/** The instruments played from recordings rather than synthesized. */
const INSTRUMENT_SAMPLES = {
  piano: PIANO_SAMPLES,
  marimba: MARIMBA_SAMPLES,
  vibes: VIBES_SAMPLES,
  harp: HARP_SAMPLES,
  upright: UPRIGHT_SAMPLES,
} as const satisfies Partial<Record<InstrumentId, InstrumentSamples>>;

export type SampledInstrumentId = keyof typeof INSTRUMENT_SAMPLES;

export const isSampledInstrument = (id: InstrumentId): id is SampledInstrumentId =>
  Object.hasOwn(INSTRUMENT_SAMPLES, id);

/**
 * Every recorded sound, loaded when a song first plays it. The grand piano has no other sound, so
 * a song waits for it; every other recorded sound plays its synthesized recipe until it is in.
 */
export class SampleBank {
  readonly drums: DrumSampler;
  private readonly instruments = new Map<SampledInstrumentId, InstrumentSampler>();

  constructor(private readonly context: BaseAudioContext) {
    this.drums = new DrumSampler(context);
  }

  /** The sampler of an instrument played from recordings, or undefined for a synthesized one. */
  samplerOf(id: InstrumentId): InstrumentSampler | undefined {
    if (!isSampledInstrument(id)) return undefined;
    let sampler = this.instruments.get(id);
    if (sampler === undefined) {
      sampler = new InstrumentSampler(this.context, INSTRUMENT_SAMPLES[id]);
      this.instruments.set(id, sampler);
    }
    return sampler;
  }

  /**
   * Loads the recorded sounds the song plays. Says whether the piano, if the song has one, could
   * be loaded; any other sound that fails keeps its synthesized recipe.
   */
  async loadFor(song: Song): Promise<boolean> {
    const { instruments, drums } = recordedSoundsOf(song);
    const [hasPiano] = await Promise.all([
      this.loadInstruments(instruments),
      this.drums.load(drums),
    ]);
    return hasPiano;
  }

  /**
   * Loads the recordings of one instrument, if it has any, so a note tried out sounds as the song
   * plays it. One that fails leaves the piano silent and any other instrument to its recipe.
   */
  async loadInstrument(id: InstrumentId): Promise<void> {
    await this.samplerOf(id)
      ?.load()
      .catch(() => {});
  }

  /** Loads the recording of one drum, if it has one and plays no sound recorded on the phone. */
  async loadDrum(channel: DrumChannel): Promise<void> {
    if (channel.recording !== undefined || !isSampledDrum(channel.sound)) return;
    await this.drums.load([channel.sound]);
  }

  /** Starts loading what the song needs and is not loaded, without waiting for it. */
  startLoadingFor(song: Song): void {
    this.loadFor(song).catch(() => {});
  }

  private async loadInstruments(ids: readonly SampledInstrumentId[]): Promise<boolean> {
    const results = await Promise.all(
      ids.map(async (id) => {
        try {
          await this.samplerOf(id)?.load();
          return true;
        } catch {
          return id !== 'piano';
        }
      }),
    );
    return results.every(Boolean);
  }
}

const recordedSoundsOf = (song: Song) => {
  const instruments = new Set<SampledInstrumentId>();
  const drums = new Set<SampledDrumId>();
  for (const channel of song.channels) {
    if (channel.kind === 'instrument' && isSampledInstrument(channel.sound)) {
      instruments.add(channel.sound);
    }
    // A drum that plays a sound recorded on the phone has no use for its own recording.
    if (
      channel.kind === 'drum' &&
      channel.recording === undefined &&
      isSampledDrum(channel.sound)
    ) {
      drums.add(channel.sound);
    }
  }
  return { instruments: [...instruments], drums: [...drums] };
};
