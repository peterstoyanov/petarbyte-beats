import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { AudioContext } from 'react-native-audio-api';

import { InstrumentSampler } from '@/audio/samples/instrumentSampler';
import { SampleBank } from '@/audio/samples/sampleBank';

import { songFrom } from '../../domain/editing/songFrom';

const SONG = songFrom(
  'var song = new Song();',
  'var keys = song.Instrument(Instruments.GrandPiano);',
  'var mallets = song.Instrument(Instruments.Marimba);',
  'var lead = song.Instrument(Instruments.Pluck);',
  'var bongo = song.Drum(Drums.Bongo);',
  'var kick = song.Drum(Drums.Kick808);',
);

afterEach(() => {
  jest.restoreAllMocks();
});

describe('SampleBank', () => {
  it('gives a sampler to the recorded instruments only, the same one each time', () => {
    const samples = new SampleBank(new AudioContext());
    expect(samples.samplerOf('marimba')).toBeInstanceOf(InstrumentSampler);
    expect(samples.samplerOf('marimba')).toBe(samples.samplerOf('marimba'));
    expect(samples.samplerOf('pluck')).toBeUndefined();
  });

  it('loads the recorded sounds the song plays, and only those', async () => {
    const context = new AudioContext();
    const decode = jest.spyOn(context, 'decodeAudioData');
    const samples = new SampleBank(context);

    await expect(samples.loadFor(SONG)).resolves.toBe(true);

    expect(samples.samplerOf('piano')?.isReady).toBe(true);
    expect(samples.samplerOf('marimba')?.isReady).toBe(true);
    expect(samples.samplerOf('harp')?.isReady).toBe(false);
    const bongo = SONG.channels.find((channel) => channel.id === 'bongo');
    expect(bongo?.kind === 'drum' && samples.drums.canPlay(bongo)).toBe(true);
    expect(decode).toHaveBeenCalled();
  });

  it('says the piano is missing when its recordings fail, but not another instrument', async () => {
    jest.spyOn(InstrumentSampler.prototype, 'load').mockRejectedValue(new Error('No such file'));
    const withoutPiano = songFrom(
      'var song = new Song();',
      'var mallets = song.Instrument(Instruments.Marimba);',
    );
    await expect(new SampleBank(new AudioContext()).loadFor(SONG)).resolves.toBe(false);
    await expect(new SampleBank(new AudioContext()).loadFor(withoutPiano)).resolves.toBe(true);
  });
});
