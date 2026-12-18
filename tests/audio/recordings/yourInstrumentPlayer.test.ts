import { describe, expect, it, jest } from '@jest/globals';
import { AudioBuffer, AudioContext } from 'react-native-audio-api';

import { YourInstrumentPlayer } from '@/audio/recordings/yourInstrumentPlayer';
import type { KeyZone, YourInstrument } from '@/domain/sounds/yourInstrument';

const zone = (overrides: Partial<KeyZone>): KeyZone => ({
  file: '0.wav',
  lowKey: 0,
  highKey: 127,
  lowVelocity: 0,
  highVelocity: 127,
  rootKey: 60,
  centsPerKey: 100,
  cents: 0,
  gain: 1,
  pan: 0,
  attackSeconds: 0,
  decaySeconds: 0,
  sustainLevel: 1,
  ...overrides,
});

/** A player of the instrument given, each of its recordings a second long. */
const playerOf = (instrument: YourInstrument) => {
  const context = new AudioContext();
  const second = new AudioBuffer({ length: 44_100, sampleRate: 44_100 });
  const sounds = new Map(instrument.zones.map(({ file }) => [file, second]));
  const source = context.createBufferSource();
  const gain = context.createGain();
  jest.spyOn(context, 'createBufferSource').mockReturnValue(source);
  jest.spyOn(context, 'createGain').mockReturnValue(gain);
  const player = new YourInstrumentPlayer(context, instrument, sounds);
  const play = (midi: number, seconds = 0.5, release = 0.3) =>
    player.play({ output: context.destination, midi, time: 1, seconds, velocity: 0.5, release });
  return { context, source, gain, play };
};

describe('YourInstrumentPlayer', () => {
  it('tunes a note to its key and lets a recording without a loop play out', () => {
    const { source, play } = playerOf({ zones: [zone({})], releaseSeconds: 0.3 });
    const stop = jest.spyOn(source, 'stop');
    play(72, 0.5, 2);
    expect(source.playbackRate.value).toBeCloseTo(2);
    // The second-long recording lasts half a second an octave up, before the release is over.
    expect(stop).toHaveBeenCalledWith(1.5);
  });

  it('loops a held note and stops it once its release has died away', () => {
    const { source, play } = playerOf({
      zones: [zone({ loop: { start: 0.2, end: 0.6 } })],
      releaseSeconds: 0.3,
    });
    const stop = jest.spyOn(source, 'stop');
    play(60, 3, 0.25);
    expect(source.loop).toBe(true);
    expect(source.loopStart).toBe(0.2);
    expect(source.loopEnd).toBe(0.6);
    // Held three seconds, then twice the release.
    expect(stop).toHaveBeenCalledWith(4.5);
  });

  it('rises over the attack, settles over the decay, and releases when the key is let go', () => {
    const { gain, play } = playerOf({
      zones: [zone({ attackSeconds: 0.1, decaySeconds: 0.3, sustainLevel: 0.5 })],
      releaseSeconds: 0.3,
    });
    const set = jest.spyOn(gain.gain, 'setValueAtTime');
    const ramp = jest.spyOn(gain.gain, 'linearRampToValueAtTime');
    const target = jest.spyOn(gain.gain, 'setTargetAtTime');
    play(60, 1, 0.3);
    expect(set).toHaveBeenCalledWith(0, 1);
    expect(ramp).toHaveBeenCalledWith(expect.closeTo(0.5), expect.closeTo(1.1));
    expect(target).toHaveBeenCalledWith(
      expect.closeTo(0.25),
      expect.closeTo(1.1),
      expect.closeTo(0.1),
    );
    expect(target).toHaveBeenLastCalledWith(0, 2, expect.closeTo(0.1));
  });

  it('pans a zone that is panned, and leaves one in the middle straight to the output', () => {
    const panned = playerOf({ zones: [zone({ pan: -0.5 })], releaseSeconds: 0.3 });
    const panner = jest.spyOn(panned.context, 'createStereoPanner');
    panned.play(60);
    expect(panner).toHaveBeenCalledTimes(1);
    expect(panner.mock.results[0]?.value).toMatchObject({ pan: { value: -0.5 } });

    const middle = playerOf({ zones: [zone({})], releaseSeconds: 0.3 });
    const none = jest.spyOn(middle.context, 'createStereoPanner');
    middle.play(60);
    expect(none).not.toHaveBeenCalled();
  });

  it('plays nothing for a zone whose recording is not decoded', () => {
    const context = new AudioContext();
    const sources = jest.spyOn(context, 'createBufferSource');
    new YourInstrumentPlayer(context, { zones: [zone({})], releaseSeconds: 0.3 }, new Map()).play({
      output: context.destination,
      midi: 60,
      time: 0,
      seconds: 1,
      velocity: 1,
      release: 0.3,
    });
    expect(sources).not.toHaveBeenCalled();
  });
});
