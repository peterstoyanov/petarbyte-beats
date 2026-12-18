import { takenNames } from '@/domain/csharp/names';
import { withoutRecording, withoutYourInstrument } from '@/domain/song/channels';
import {
  isCodeName,
  requireChannelId,
  type ChannelId,
  type RecordingName,
} from '@/domain/song/ids';
import type { Range } from '@/domain/song/limits';
import { SETTING_RANGES } from '@/domain/song/settingRanges';
import type { Channel, Master, Mixer, Note, Pattern, Song } from '@/domain/song/types';
import { INSTRUMENTS, isDrumId, type SoundId } from '@/domain/sounds/catalog';

import { mapPatterns } from './patternEdits';

/** The mixer settings that are numbers, each with its range. */
export type MixerSetting = Exclude<keyof Mixer, 'isMuted' | 'isSoloed'>;
export type DrumSetting = 'pitch' | 'decay';
export type MasterSetting = keyof Master;

const MASTER_RANGE = { min: 0, max: 1 } as const satisfies Range;
const SEMITONES_PER_OCTAVE = 12;

/** Sets one of a channel's mixer settings, kept within its range. */
export const setMixerValue = (
  song: Song,
  channelId: ChannelId,
  setting: MixerSetting,
  value: number,
): Song =>
  withChannel(song, channelId, (channel) => {
    const next = clamp(value, SETTING_RANGES[setting]);
    if (next === undefined || next === channel.mixer[setting]) return channel;
    return { ...channel, mixer: { ...channel.mixer, [setting]: next } };
  });

/** Sets a drum's pitch, in whole semitones, or how long it rings. */
export const setDrumValue = (
  song: Song,
  channelId: ChannelId,
  setting: DrumSetting,
  value: number,
): Song =>
  withChannel(song, channelId, (channel) => {
    if (channel.kind !== 'drum') return channel;
    const rounded = setting === 'pitch' ? Math.round(value) : value;
    const next = clamp(rounded, SETTING_RANGES[setting]);
    return next === undefined || next === channel[setting]
      ? channel
      : { ...channel, [setting]: next };
  });

/** Sets how long an instrument's notes ring on after they end, in seconds. */
export const setRelease = (song: Song, channelId: ChannelId, seconds: number): Song =>
  withChannel(song, channelId, (channel) => {
    if (channel.kind !== 'instrument') return channel;
    const next = clamp(seconds, SETTING_RANGES.releaseSeconds);
    return next === undefined || next === channel.releaseSeconds
      ? channel
      : { ...channel, releaseSeconds: next };
  });

/** Sets the master volume, or how much of the shared reverb or delay comes back. */
export const setMasterValue = (song: Song, setting: MasterSetting, value: number): Song => {
  const next = clamp(value, MASTER_RANGE);
  if (next === undefined || next === song.master[setting]) return song;
  return { ...song, master: { ...song.master, [setting]: next } };
};

/** One of a channel's numbers, as the channel panel's controls set it. */
export type ChannelSetting =
  | { readonly kind: 'mixer'; readonly setting: MixerSetting }
  | { readonly kind: 'drum'; readonly setting: DrumSetting }
  | { readonly kind: 'release' };

/** Sets one of a channel's numbers, kept within its range. */
export const setChannelSetting = (
  song: Song,
  channelId: ChannelId,
  setting: ChannelSetting,
  value: number,
): Song => {
  switch (setting.kind) {
    case 'mixer':
      return setMixerValue(song, channelId, setting.setting, value);
    case 'drum':
      return setDrumValue(song, channelId, setting.setting, value);
    case 'release':
      return setRelease(song, channelId, value);
  }
};

/** A channel's value for one of its settings; undefined for a setting its kind does not have. */
export const channelSettingValue = (
  channel: Channel,
  setting: ChannelSetting,
): number | undefined => {
  switch (setting.kind) {
    case 'mixer':
      return channel.mixer[setting.setting];
    case 'drum':
      return channel.kind === 'drum' ? channel[setting.setting] : undefined;
    case 'release':
      return channel.kind === 'instrument' ? channel.releaseSeconds : undefined;
  }
};

export type ChannelRenamed =
  | { readonly status: 'renamed'; readonly song: Song }
  | { readonly status: 'invalid' }
  | { readonly status: 'taken' };

/** Renames a channel, and its tracks in every pattern, as the web studio's channel panel does. */
export const renameChannel = (song: Song, channelId: ChannelId, text: string): ChannelRenamed => {
  const name = text.trim();
  const target = song.channels.find((channel) => channel.id === channelId);
  if (target === undefined || !isCodeName(name)) return { status: 'invalid' };
  if (name === channelId) return { status: 'renamed', song };
  const taken = takenNames({
    channelIds: song.channels.map((channel) => channel.id),
    patternNames: song.patterns.map((pattern) => pattern.name),
  });
  if (taken.has(name)) return { status: 'taken' };
  const renamed = requireChannelId(name);
  return {
    status: 'renamed',
    song: {
      ...song,
      channels: song.channels.map((channel) =>
        channel === target ? { ...channel, id: renamed } : channel,
      ),
      patterns: mapPatterns(song, (pattern) => rekeyed(pattern, channelId, renamed)),
    },
  };
};

/**
 * Gives a channel another sound of its kind: a drum another drum, an instrument another
 * instrument. An instrument's notes move by octaves into the new sound's range and its release
 * becomes the new sound's own, as in the web studio. A channel that played a sound of your own
 * plays the sound picked instead. The same song for a sound of the other kind.
 */
export const changeSound = (song: Song, channelId: ChannelId, sound: SoundId): Song => {
  const target = song.channels.find((channel) => channel.id === channelId);
  if (target === undefined) return song;
  if (target.kind === 'drum') {
    // Picking a drum, even the stand-in it has, means the drum itself, not the recording.
    if (!isDrumId(sound) || (target.sound === sound && target.recording === undefined)) return song;
    return replaceChannel(song, target, { ...withoutRecording(target), sound });
  }
  if (isDrumId(sound)) return song;
  if (target.sound === sound) {
    return target.recording === undefined
      ? song
      : replaceChannel(song, target, withoutYourInstrument(target));
  }
  const { lowest, highest, releaseSeconds } = INSTRUMENTS[sound];
  const changed: Channel = { ...withoutYourInstrument(target), sound, releaseSeconds };
  return {
    ...replaceChannel(song, target, changed),
    patterns: mapPatterns(song, (pattern) => {
      const notes = pattern.notes[channelId];
      if (notes === undefined) return pattern;
      const folded = notes.map((note) => foldInto(note, lowest, highest));
      return { ...pattern, notes: { ...pattern.notes, [channelId]: folded } };
    }),
  };
};

/**
 * Makes a channel play a sound of your own: a drum a recorded or brought-in hit, an instrument one
 * of your own instruments, which also gives the channel that instrument's release. The channel's
 * sound stays as its stand-in. The same song when it already plays it.
 */
export const playYourSound = (
  song: Song,
  channelId: ChannelId,
  recording: RecordingName,
  releaseSeconds?: number,
): Song => {
  const target = song.channels.find((channel) => channel.id === channelId);
  if (target === undefined || target.recording === recording) return song;
  if (target.kind === 'drum') return replaceChannel(song, target, { ...target, recording });
  return replaceChannel(song, target, {
    ...target,
    recording,
    ...(releaseSeconds === undefined ? {} : { releaseSeconds }),
  });
};

/** Deletes a channel, and its tracks in every pattern. */
export const deleteChannel = (song: Song, channelId: ChannelId): Song => {
  if (!song.channels.some((channel) => channel.id === channelId)) return song;
  return {
    ...song,
    channels: song.channels.filter((channel) => channel.id !== channelId),
    patterns: mapPatterns(song, (pattern) => withoutTrack(pattern, channelId)),
  };
};

const withChannel = (
  song: Song,
  channelId: ChannelId,
  change: (channel: Channel) => Channel,
): Song => {
  const target = song.channels.find((channel) => channel.id === channelId);
  if (target === undefined) return song;
  const changed = change(target);
  return changed === target ? song : replaceChannel(song, target, changed);
};

const replaceChannel = (song: Song, target: Channel, changed: Channel): Song => ({
  ...song,
  channels: song.channels.map((channel) => (channel === target ? changed : channel)),
});

const rekeyed = (pattern: Pattern, from: ChannelId, to: ChannelId): Pattern => {
  const { [from]: hits, ...otherHits } = pattern.hits;
  const { [from]: notes, ...otherNotes } = pattern.notes;
  return {
    ...pattern,
    hits: hits === undefined ? pattern.hits : { ...otherHits, [to]: hits },
    notes: notes === undefined ? pattern.notes : { ...otherNotes, [to]: notes },
  };
};

const withoutTrack = (pattern: Pattern, channelId: ChannelId): Pattern => {
  const { [channelId]: _hits, ...hits } = pattern.hits;
  const { [channelId]: _notes, ...notes } = pattern.notes;
  return { ...pattern, hits, notes };
};

const foldInto = (note: Note, lowest: number, highest: number): Note => {
  let midi = note.midi;
  while (midi < lowest) midi += SEMITONES_PER_OCTAVE;
  while (midi > highest) midi -= SEMITONES_PER_OCTAVE;
  return midi === note.midi ? note : { ...note, midi };
};

/** A value within a range; undefined for one that is not a number. */
const clamp = (value: number, { min, max }: Range): number | undefined =>
  Number.isNaN(value) ? undefined : Math.min(max, Math.max(min, value));
