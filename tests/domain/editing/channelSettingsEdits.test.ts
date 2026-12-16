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

  it('gives back the very same song for an edit that changes nothing, so undo skips it', () => {
    expect(setMasterValue(SONG, 'volume', SONG.master.volume)).toBe(SONG);
    expect(setMasterValue(SONG, 'reverb', Number.NaN)).toBe(SONG);
    expect(setRelease(SONG, LEAD, Number.NaN)).toBe(SONG);
    expect(setDrumValue(SONG, KICK, 'decay', Number.NaN)).toBe(SONG);
    expect(setMixerValue(SONG, requireChannelId('gone'), 'volume', 0.5)).toBe(SONG);
  });

  it('reads nothing for a setting the channel does not have', () => {
    const lead = channel(SONG, 'lead');
    if (lead?.kind !== 'instrument') throw new Error('The lead should be an instrument.');
    expect(channelSettingValue(lead, { kind: 'drum', setting: 'pitch' })).toBeUndefined();
    expect(channelSettingValue(lead, { kind: 'release' })).toBe(lead.releaseSeconds);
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

  it('keeps the song as it is for its own name, spaces around it aside', () => {
    expect(renameChannel(SONG, KICK, '  kick ')).toEqual({ status: 'renamed', song: SONG });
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

  it("moves a note below the new sound's range up, and leaves notes in range alone", () => {
    const low = songFrom(
      'var song = new Song();',
      'var keys = song.Instrument(Instruments.Pluck);',
      'keys.Play(0, 2, "C2 C5");',
      'var pad = song.Instrument(Instruments.Pluck);',
    );
    const keys = requireChannelId('keys');
    // The bell starts at C3 (48), so C2 (36) goes up an octave and C5 stays.
    const bell = changeSound(low, keys, 'bell');
    const [moved, kept] = bell.patterns[0].notes[keys] ?? [];
    expect(moved?.midi).toBe(48);
    expect(kept).toBe(low.patterns[0].notes[keys]?.[1]);
    // A channel with no notes in a pattern changes its sound all the same.
    expect(channel(changeSound(low, requireChannelId('pad'), 'bell'), 'pad')?.sound).toBe('bell');
  });

  it('plays the drum picked in place of a recording, even the drum that stood in for it', () => {
    const recorded = songFrom(
      'var song = new Song();',
      'var low = song.Drum(Drums.Kick808);',
      'low.Recording = "low-1";',
    );
    const low = requireChannelId('low');
    expect(channel(changeSound(recorded, low, 'kick808'), 'low')).not.toHaveProperty('recording');
    expect(channel(changeSound(recorded, low, 'clap'), 'low')).toMatchObject({ sound: 'clap' });
    expect(channel(changeSound(recorded, low, 'clap'), 'low')).not.toHaveProperty('recording');
  });

  it('gives back the same song for the sound the channel has, or a channel that is gone', () => {
    expect(changeSound(SONG, LEAD, 'pluck')).toBe(SONG);
    expect(changeSound(SONG, requireChannelId('gone'), 'piano')).toBe(SONG);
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
