import {
  INSTRUMENTS,
  isDrumId,
  type DrumId,
  type InstrumentId,
  type SoundId,
} from '@/domain/sounds/catalog';

import { DEFAULT_DRUM_SETTINGS, DEFAULT_MIXER } from './defaults';
import type { ChannelId } from './ids';
import type { Channel, DrumChannel, InstrumentChannel, Song } from './types';

/**
 * A channel with default settings for any sound: a drum channel for drums, otherwise an
 * instrument channel.
 */
export const createChannel = (id: ChannelId, sound: SoundId): Channel =>
  isDrumId(sound) ? createDrumChannel(id, sound) : createInstrumentChannel(id, sound);

export const createDrumChannel = (id: ChannelId, sound: DrumId): DrumChannel => ({
  kind: 'drum',
  id,
  sound,
  mixer: DEFAULT_MIXER,
  ...DEFAULT_DRUM_SETTINGS,
});

export const createInstrumentChannel = (id: ChannelId, sound: InstrumentId): InstrumentChannel => ({
  kind: 'instrument',
  id,
  sound,
  mixer: DEFAULT_MIXER,
  releaseSeconds: INSTRUMENTS[sound].releaseSeconds,
});

/** The drum with its recording taken off, so it plays its own sound again. */
export const withoutRecording = (channel: DrumChannel): DrumChannel => {
  const { recording, ...drum } = channel;
  return recording === undefined ? channel : drum;
};

/** The instrument with your own instrument taken off, so it plays its own sound again. */
export const withoutYourInstrument = (channel: InstrumentChannel): InstrumentChannel => {
  const { recording, ...instrument } = channel;
  return recording === undefined ? channel : instrument;
};

/** Either kind of channel without its sound of your own. */
const withItsOwnSound = (channel: Channel): Channel =>
  channel.kind === 'drum' ? withoutRecording(channel) : withoutYourInstrument(channel);

/** Whether any channel of the song plays a sound of your own, recorded or brought in. */
export const hasRecordings = (song: Song): boolean =>
  song.channels.some((channel) => channel.recording !== undefined);

/**
 * The song as it sounds where the sounds of your own cannot go, as in the web studio: every
 * channel plays its own sound.
 */
export const withoutRecordings = (song: Song): Song =>
  hasRecordings(song) ? { ...song, channels: song.channels.map(withItsOwnSound) } : song;
