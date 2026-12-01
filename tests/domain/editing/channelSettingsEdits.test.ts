import { describe, expect, it } from '@jest/globals';

import {
  changeSound,
  channelSettingValue,
  deleteChannel,
  renameChannel,
  setDrumValue,
  setMasterValue,
  setMixerValue,
  setChannelSetting,
  setRelease,
} from '@/domain/editing/channelSettingsEdits';
import { requireChannelId } from '@/domain/song/ids';
import type { Song } from '@/domain/song/types';

import { songFrom } from './songFrom';

const SONG = songFrom(
  'var song = new Song();',
  'var kick = song.Drum(Drums.Kick808, "x...............");',
  'var lead = song.Instrument(Instruments.Pluck);',
  'lead.Play(0, 2, "C7");',
);
const KICK = requireChannelId('kick');
const LEAD = requireChannelId('lead');
const channel = (song: Song, id: string) => song.channels.find((found) => found.id === id);

describe('channel settings', () => {
  it('sets a mixer setting within its range, and ignores what is not a number', () => {
    expect(channel(setMixerValue(SONG, KICK, 'pan', -3), 'kick')?.mixer.pan).toBe(-1);
    expect(channel(setMixerValue(SONG, KICK, 'reverb', 0.4), 'kick')?.mixer.reverb).toBe(0.4);
    expect(setMixerValue(SONG, KICK, 'volume', Number.NaN)).toBe(SONG);
    expect(setMixerValue(SONG, KICK, 'volume', 0.8)).toBe(SONG);
  });

  it("sets a drum's pitch in whole semitones and how long it rings", () => {
    expect(channel(setDrumValue(SONG, KICK, 'pitch', 3.6), 'kick')).toMatchObject({ pitch: 4 });
    expect(channel(setDrumValue(SONG, KICK, 'decay', 9), 'kick')).toMatchObject({ decay: 3 });
    expect(setDrumValue(SONG, LEAD, 'pitch', 3)).toBe(SONG);
  });

  it("sets an instrument's release", () => {
    expect(channel(setRelease(SONG, LEAD, 1.5), 'lead')).toMatchObject({ releaseSeconds: 1.5 });
    expect(setRelease(SONG, KICK, 1.5)).toBe(SONG);
  });

  it('sets and reads a setting of any kind through one function', () => {
    const louder = setChannelSetting(SONG, KICK, { kind: 'mixer', setting: 'volume' }, 0.5);
    const kick = channel(louder, 'kick');
    if (kick === undefined) throw new Error('The kick should still be there.');
    expect(channelSettingValue(kick, { kind: 'mixer', setting: 'volume' })).toBe(0.5);
    expect(channelSettingValue(kick, { kind: 'drum', setting: 'pitch' })).toBe(0);
    expect(channelSettingValue(kick, { kind: 'release' })).toBeUndefined();
    const lead = setChannelSetting(SONG, LEAD, { kind: 'release' }, 2);
    expect(channel(lead, 'lead')).toMatchObject({ releaseSeconds: 2 });
  });

  it('sets the master volume, reverb and delay', () => {
    expect(setMasterValue(SONG, 'delay', 2).master.delay).toBe(1);
  });
});

describe('renameChannel', () => {
  it('renames a channel and its tracks', () => {
    const result = renameChannel(SONG, KICK, 'boom');
    if (result.status !== 'renamed') throw new Error('The channel should have been renamed.');
    const boom = requireChannelId('boom');
    expect(channel(result.song, 'boom')?.kind).toBe('drum');
    expect(result.song.patterns[0].hits[boom]).toEqual(SONG.patterns[0].hits[KICK]);
    expect(result.song.patterns[0].hits[KICK]).toBeUndefined();
  });

  it('refuses a name that is not one word or is taken', () => {
    expect(renameChannel(SONG, KICK, '2kick')).toEqual({ status: 'invalid' });
    expect(renameChannel(SONG, KICK, 'lead')).toEqual({ status: 'taken' });
    expect(renameChannel(SONG, KICK, 'main')).toEqual({ status: 'taken' });
  });
});

describe('changeSound', () => {
  it("moves an instrument's notes by octaves into the new sound's range, with its release", () => {
    // C7 (96) is past the sub bass, which reaches C4 (60) at most.
    const sub = changeSound(SONG, LEAD, 'sub');
    expect(sub.patterns[0].notes[LEAD]?.[0]?.midi).toBe(60);
    expect(channel(sub, 'lead')).toMatchObject({ sound: 'sub', releaseSeconds: 0.06 });
  });

  it('gives a drum another drum, and refuses a sound of the other kind', () => {
    expect(channel(changeSound(SONG, KICK, 'clap'), 'kick')?.sound).toBe('clap');
    expect(changeSound(SONG, KICK, 'piano')).toBe(SONG);
    expect(changeSound(SONG, LEAD, 'clap')).toBe(SONG);
  });
});

describe('deleteChannel', () => {
  it('deletes a channel and its tracks', () => {
    const song = deleteChannel(SONG, KICK);
    expect(song.channels.map((found) => found.id)).toEqual(['lead']);
    expect(song.patterns[0].hits[KICK]).toBeUndefined();
    expect(deleteChannel(song, KICK)).toBe(song);
  });
});
