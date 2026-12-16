import type { AudioBuffer, AudioNode, BaseAudioContext } from 'react-native-audio-api';

import type { RecordingName } from '@/domain/song/ids';
import type { DrumChannel, Song } from '@/domain/song/types';

const SEMITONES_PER_OCTAVE = 12;
/** How fast a recording fades once its decay is up, short enough to cut it but not to click. */
const CUT_TIME_CONSTANT = 0.01;
/** A recording is cut after its decay, as a factor of its length; 1 lets it play out. */
const FULL_DECAY = 1;

/** Where a recording is kept, for decoding it. */
export type RecordingSource = (name: RecordingName) => string;

type RecordingHitSpec = {
  readonly channel: DrumChannel;
  readonly output: AudioNode;
  readonly time: number;
  readonly velocity: number;
};

/**
 * The sounds recorded on the phone, decoded for the context they play in. A drum that plays a
 * recording is tuned by its pitch, as a tape played faster or slower, and cut short by its decay.
 */
export class RecordingBank {
  private readonly sounds = new Map<RecordingName, AudioBuffer>();
  private readonly loading = new Map<RecordingName, Promise<void>>();

  constructor(
    private readonly context: BaseAudioContext,
    private readonly sourceOf: RecordingSource,
  ) {}

  /**
   * Decodes the recordings the song plays that are not decoded yet, and gives the ones that
   * could not be, as when a file is gone. Their drums play their own sound.
   */
  async loadFor(song: Song): Promise<RecordingName[]> {
    const names = recordingsOf(song);
    await Promise.all(names.map((name) => this.load(name)));
    return names.filter((name) => !this.sounds.has(name));
  }

  /** Whether the drum's recording is ready to play in its place. */
  canPlay(channel: DrumChannel): boolean {
    return channel.recording !== undefined && this.sounds.has(channel.recording);
  }

  /** Plays the drum's recording; nothing when it is not ready, which canPlay tells first. */
  play({ channel, output, time, velocity }: RecordingHitSpec): void {
    const sound = channel.recording === undefined ? undefined : this.sounds.get(channel.recording);
    if (sound === undefined) return;

    const rate = 2 ** (channel.pitch / SEMITONES_PER_OCTAVE);
    const source = this.context.createBufferSource();
    const level = this.context.createGain();
    source.buffer = sound;
    source.playbackRate.value = rate;
    level.gain.setValueAtTime(velocity, time);
    const length = sound.duration / rate;
    const end = time + length * Math.min(channel.decay, FULL_DECAY);
    if (channel.decay < FULL_DECAY) level.gain.setTargetAtTime(0, end, CUT_TIME_CONSTANT);
    source.connect(level);
    level.connect(output);
    source.start(time);
    source.stop(time + length);
  }

  private load(name: RecordingName): Promise<void> {
    if (this.sounds.has(name)) return Promise.resolve();
    const pending =
      this.loading.get(name) ??
      this.context.decodeAudioData(this.sourceOf(name)).then(
        (sound) => {
          this.sounds.set(name, sound);
          this.loading.delete(name);
        },
        () => {
          this.loading.delete(name);
        },
      );
    this.loading.set(name, pending);
    return pending;
  }
}

const recordingsOf = (song: Song): RecordingName[] => [
  ...new Set(
    song.channels.flatMap((channel) =>
      channel.kind === 'drum' && channel.recording !== undefined ? [channel.recording] : [],
    ),
  ),
];
