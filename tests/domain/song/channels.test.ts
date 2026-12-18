import { describe, expect, it } from '@jest/globals';

import {
  createChannel,
  createDrumChannel,
  createInstrumentChannel,
  hasRecordings,
  withoutRecording,
  withoutRecordings,
  withoutYourInstrument,
} from '@/domain/song/channels';
import { DEFAULT_MIXER } from '@/domain/song/defaults';
import { requireChannelId } from '@/domain/song/ids';
import { INSTRUMENTS } from '@/domain/sounds/catalog';

import { songFrom } from '../editing/songFrom';

describe('createDrumChannel', () => {
  it('starts with the default mixer, pitch and decay', () => {
    expect(createDrumChannel(requireChannelId('kick'), 'kick808')).toEqual({
      kind: 'drum',
      id: 'kick',
      sound: 'kick808',
      mixer: DEFAULT_MIXER,
      pitch: 0,
      decay: 1,
    });
  });
});

describe('createInstrumentChannel', () => {
  it("takes the release time from the instrument's catalog entry", () => {
    expect(createInstrumentChannel(requireChannelId('pad'), 'pad')).toEqual({
      kind: 'instrument',
      id: 'pad',
      sound: 'pad',
      mixer: DEFAULT_MIXER,
      releaseSeconds: INSTRUMENTS.pad.releaseSeconds,
    });
  });
});

describe('createChannel', () => {
  it('makes a drum channel for a drum sound', () => {
    expect(createChannel(requireChannelId('snare'), 'snare909').kind).toBe('drum');
  });

  it('makes an instrument channel for an instrument sound', () => {
    expect(createChannel(requireChannelId('keys'), 'epiano').kind).toBe('instrument');
  });
});

describe('recordings on drums', () => {
  const recorded = songFrom(
    'var song = new Song();',
    'var low = song.Drum(Drums.Kick808);',
    'var keys = song.Instrument(Instruments.ElectricPiano);',
    'low.Recording = "low-1";',
  );
  const plain = songFrom(
    'var song = new Song();',
    'var low = song.Drum(Drums.Kick808);',
    'var keys = song.Instrument(Instruments.ElectricPiano);',
  );
  const [recordedLow] = recorded.channels;
  const [plainLow] = plain.channels;

  it('takes a recording off a drum, and leaves a drum without one as it is', () => {
    if (recordedLow?.kind !== 'drum' || plainLow?.kind !== 'drum') throw new Error('A drum first.');
    expect(withoutRecording(recordedLow)).toEqual(plainLow);
    expect(withoutRecording(plainLow)).toBe(plainLow);
  });

  it('tells whether a song plays a recording', () => {
    expect(hasRecordings(recorded)).toBe(true);
    expect(hasRecordings(plain)).toBe(false);
  });

  it('gives every drum its own sound back, and leaves a song without recordings as it is', () => {
    expect(withoutRecordings(recorded)).toEqual(plain);
    expect(withoutRecordings(plain)).toBe(plain);
  });
});

describe('instruments of your own', () => {
  const yours = songFrom(
    'var song = new Song();',
    'var keys = song.Instrument(Instruments.ElectricPiano);',
    'keys.Recording = "warm-strings";',
  );
  const plain = songFrom(
    'var song = new Song();',
    'var keys = song.Instrument(Instruments.ElectricPiano);',
  );
  const [yourKeys] = yours.channels;
  const [plainKeys] = plain.channels;

  it('takes the instrument of your own off a channel, back to its own', () => {
    if (yourKeys?.kind !== 'instrument' || plainKeys?.kind !== 'instrument') {
      throw new Error('An instrument first.');
    }
    expect(withoutYourInstrument(yourKeys)).toEqual(plainKeys);
    expect(withoutYourInstrument(plainKeys)).toBe(plainKeys);
  });

  it('counts as a sound of your own the song plays, and goes where sounds of your own cannot', () => {
    expect(hasRecordings(yours)).toBe(true);
    expect(withoutRecordings(yours)).toEqual(plain);
  });
});
