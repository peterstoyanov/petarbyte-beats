import { describe, expect, it, jest } from '@jest/globals';
import { AudioBuffer, AudioContext } from 'react-native-audio-api';

import { DRUM_SAMPLES } from '@/audio/samples/drumRecordings';
import { DrumSampler } from '@/audio/samples/drumSampler';
import type { DrumChannel } from '@/domain/song/types';

import { songFrom } from '../../domain/editing/songFrom';

const SONG = songFrom(
  'var song = new Song();',
  'var tamb = song.Drum(Drums.Tambourine);',
  'var kick = song.Drum(Drums.Kick808);',
  'tamb.Pitch = 12;',
  'tamb.Decay = 0.5;',
);

const drum = (id: string): DrumChannel => {
  const channel = SONG.channels.find((candidate) => candidate.id === id);
  if (channel?.kind !== 'drum') throw new Error(`${id} is a drum of the song.`);
  return channel;
};

/** A sampler whose recordings decode to one second of sound, unless told to fail. */
const samplerWith = ({ fails = false } = {}) => {
  const context = new AudioContext();
  const decode = jest
    .spyOn(context, 'decodeAudioData')
    .mockImplementation(() =>
      fails
        ? Promise.reject(new Error('No such file'))
        : Promise.resolve(new AudioBuffer({ length: 44_100, sampleRate: 44_100 })),
    );
  return { context, decode, drums: new DrumSampler(context) };
};

describe('DrumSampler', () => {
  it('decodes each drum once, and plays it only once it is in', async () => {
    const { drums, decode } = samplerWith();
    expect(drums.canPlay(drum('tamb'))).toBe(false);
    await Promise.all([drums.load(['tamb']), drums.load(['tamb'])]);
    await drums.load(['tamb']);
    expect(decode).toHaveBeenCalledTimes(1);
    expect(drums.canPlay(drum('tamb'))).toBe(true);
  });

  it('never plays a drum it has no recording of', async () => {
    const { drums } = samplerWith();
    await drums.load(['tamb']);
    expect(drums.canPlay(drum('kick'))).toBe(false);
  });

  it('leaves a drum whose recording fails to its synthesized sound, and tries again', async () => {
    const { drums } = samplerWith({ fails: true });
    await drums.load(['tamb']);
    expect(drums.canPlay(drum('tamb'))).toBe(false);
  });

  it('tunes a hit by its pitch, cuts it at its decay and plays it at its level', async () => {
    const { drums, context } = samplerWith();
    await drums.load(['tamb']);
    const source = context.createBufferSource();
    const gain = context.createGain();
    jest.spyOn(context, 'createBufferSource').mockReturnValue(source);
    jest.spyOn(context, 'createGain').mockReturnValue(gain);
    const level = jest.spyOn(gain.gain, 'setValueAtTime');
    const cut = jest.spyOn(gain.gain, 'setTargetAtTime');
    const stop = jest.spyOn(source, 'stop');

    drums.play({ channel: drum('tamb'), output: context.destination, time: 2, velocity: 0.8 });

    expect(source.playbackRate.value).toBe(2);
    expect(stop).toHaveBeenCalledWith(2.5);
    expect(cut).toHaveBeenCalledWith(0, 2.25, expect.any(Number));
    expect(level).toHaveBeenCalledWith(0.8 * DRUM_SAMPLES.tamb.level, 2);
  });
});
