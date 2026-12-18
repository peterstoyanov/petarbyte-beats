import {
  INSTRUMENTS,
  isAppOnly,
  isDrumId,
  WEB_STAND_INS,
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

/** Whether any channel plays an instrument only the app has, such as the orchestra. */
export const hasAppOnlySounds = (song: Song): boolean =>
  song.channels.some((channel) => channel.kind === 'instrument' && isAppOnly(channel.sound));

/** The instrument with an app-only sound swapped for the web studio's nearest one. */
const withWebSound = (channel: Channel): Channel =>
  channel.kind === 'instrument' && isAppOnly(channel.sound)
    ? { ...channel, sound: WEB_STAND_INS[channel.sound] }
    : channel;

/**
 * The song as the web studio can play it: no sounds of your own, and the web studio's nearest
 * sound for each instrument only the app has.
 */
export const forTheWebStudio = (song: Song): Song =>
  hasAppOnlySounds(song)
    ? { ...song, channels: withoutRecordings(song).channels.map(withWebSound) }
    : withoutRecordings(song);
