import type { AudioBuffer, AudioNode, BaseAudioContext } from 'react-native-audio-api';

import type { MidiNote } from '@/domain/music/notes';
import type { RecordingName } from '@/domain/song/ids';
import type { Channel, DrumChannel, InstrumentChannel, Song } from '@/domain/song/types';
import type { YourInstrument } from '@/domain/sounds/yourInstrument';

import { YourInstrumentPlayer } from './yourInstrumentPlayer';

const SEMITONES_PER_OCTAVE = 12;
/** How fast a recording fades once its decay is up, short enough to cut it but not to click. */
const CUT_TIME_CONSTANT = 0.01;
/** A recording is cut after its decay, as a factor of its length; 1 lets it play out. */
const FULL_DECAY = 1;

/** An instrument of your own as kept: how it plays, and where each of its recordings is. */
export type StoredInstrument = {
  readonly instrument: YourInstrument;
  readonly uriOf: (file: string) => string;
};

/** Where the sounds of your own are kept, for decoding them. */
export type RecordingSource = {
  /** Where a recorded or brought-in hit is. */
  readonly hitUri: (name: RecordingName) => string;
  /** An instrument of your own, or undefined when it is no longer on the phone. */
  readonly instrument: (name: RecordingName) => Promise<StoredInstrument | undefined>;
};

/** No sounds of your own, so every channel plays its own sound. */
export const NO_RECORDINGS: RecordingSource = {
  hitUri: () => '',
  instrument: () => Promise.resolve(undefined),
};

type RecordingHitSpec = {
  readonly channel: DrumChannel;
  readonly output: AudioNode;
  readonly time: number;
  readonly velocity: number;
};

type YourNoteSpec = {
  readonly channel: InstrumentChannel;
  readonly output: AudioNode;
  readonly midi: MidiNote;
  readonly time: number;
  readonly seconds: number;
  readonly velocity: number;
};

/**
 * The sounds of your own, decoded for the context they play in: hits, recorded or brought in,
 * that play in place of their drums, and instruments that play in place of theirs. A drum that
 * plays a recording is tuned by its pitch, as a tape played faster or slower, and cut short by its
 * decay; an instrument plays its notes as YourInstrumentPlayer does.
 */
export class RecordingBank {
  private readonly hits = new Map<RecordingName, AudioBuffer>();
  private readonly instruments = new Map<RecordingName, YourInstrumentPlayer>();
  private readonly loading = new Map<RecordingName, Promise<void>>();

  constructor(
    private readonly context: BaseAudioContext,
    private readonly source: RecordingSource,
  ) {}

  /**
   * Decodes the sounds of your own the song plays that are not decoded yet, and gives the ones
   * that could not be, as when a file is gone. Their channels play their own sound.
   */
  async loadFor(song: Song): Promise<RecordingName[]> {
    const channels = channelsWithRecordings(song);
    await Promise.all(channels.map((channel) => this.load(channel)));
    return [...new Set(channels.filter((channel) => !this.isLoaded(channel)).map(recordingOf))];
  }

  /** Whether the drum's recording is ready to play in its place. */
  canPlay(channel: DrumChannel): boolean {
    return channel.recording !== undefined && this.hits.has(channel.recording);
  }

  /** Whether the instrument of your own is ready to play in the channel's place. */
  canPlayNote(channel: InstrumentChannel): boolean {
    return channel.recording !== undefined && this.instruments.has(channel.recording);
  }

  /** Plays the drum's recording; nothing when it is not ready, which canPlay tells first. */
  play({ channel, output, time, velocity }: RecordingHitSpec): void {
    const sound = channel.recording === undefined ? undefined : this.hits.get(channel.recording);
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

  /** Plays a note on the instrument of your own; nothing when it is not ready. */
  playNote({ channel, ...note }: YourNoteSpec): void {
    const player =
      channel.recording === undefined ? undefined : this.instruments.get(channel.recording);
    player?.play({ ...note, release: channel.releaseSeconds });
  }

  /** Forgets a decoded sound, so a new one kept by the same name is decoded afresh. */
  forget(name: RecordingName): void {
    this.hits.delete(name);
    this.instruments.delete(name);
  }

  private isLoaded(channel: ChannelWithRecording): boolean {
    return channel.kind === 'drum'
      ? this.hits.has(channel.recording)
      : this.instruments.has(channel.recording);
  }

  private load(channel: ChannelWithRecording): Promise<void> {
    if (this.isLoaded(channel)) return Promise.resolve();
    const name = channel.recording;
    const pending =
      this.loading.get(name) ??
      (channel.kind === 'drum' ? this.decodeHit(name) : this.decodeInstrument(name)).finally(() =>
        this.loading.delete(name),
      );
    this.loading.set(name, pending);
    return pending;
  }

  private async decodeHit(name: RecordingName): Promise<void> {
    try {
      this.hits.set(name, await this.context.decodeAudioData(this.source.hitUri(name)));
    } catch {
      // Gone: its drum plays its own sound.
    }
  }

  private async decodeInstrument(name: RecordingName): Promise<void> {
    try {
      const stored = await this.source.instrument(name);
      if (stored === undefined) return;
      const files = [...new Set(stored.instrument.zones.map((zone) => zone.file))];
      const sounds = await Promise.all(
        files.map(
          async (file) => [file, await this.context.decodeAudioData(stored.uriOf(file))] as const,
        ),
      );
      this.instruments.set(
        name,
        new YourInstrumentPlayer(this.context, stored.instrument, new Map(sounds)),
      );
    } catch {
      // Gone or broken: its channel plays its own instrument.
    }
  }
}

type ChannelWithRecording = Channel & { readonly recording: RecordingName };

const hasRecording = (channel: Channel): channel is ChannelWithRecording =>
  channel.recording !== undefined;

const recordingOf = (channel: ChannelWithRecording): RecordingName => channel.recording;

/** The channels of the song that play a sound of your own, one for each sound. */
const channelsWithRecordings = (song: Song): ChannelWithRecording[] => {
  const seen = new Set<RecordingName>();
  return song.channels.filter(hasRecording).filter((channel) => {
    if (seen.has(channel.recording)) return false;
    seen.add(channel.recording);
    return true;
  });
};
