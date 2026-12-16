import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { AudioBuffer, AudioManager, AudioRecorder } from 'react-native-audio-api';

import { askForMicrophone, MicrophoneError, startTake } from '@/audio/recordings/microphone';

type AudioReady = Parameters<AudioRecorder['onAudioReady']>[1];

/** Catches what the recorder would call with each chunk, so the test can play the microphone. */
const listenToRecorder = () => {
  let deliver: AudioReady = () => {};
  jest.spyOn(AudioRecorder.prototype, 'onAudioReady').mockImplementation((_options, callback) => {
    deliver = callback;
    return { status: 'success' };
  });
  return {
    speak: (values: readonly number[], sampleRate = 48_000) => {
      const buffer = new AudioBuffer({ length: values.length, sampleRate });
      // The mock's buffer holds no samples, so it is given these.
      jest.spyOn(buffer, 'getChannelData').mockReturnValue(Float32Array.from(values));
      deliver({ buffer, numFrames: values.length, when: 0 });
    },
  };
};

afterEach(() => {
  jest.restoreAllMocks();
});

describe('askForMicrophone', () => {
  it('says whether the person let the app record', async () => {
    const ask = jest.spyOn(AudioManager, 'requestRecordingPermissions');
    ask.mockResolvedValueOnce('Granted');
    expect(await askForMicrophone()).toBe(true);
    ask.mockResolvedValueOnce('Denied');
    expect(await askForMicrophone()).toBe(false);
  });
});

describe('startTake', () => {
  it('gives the sound heard between start and stop, at the rate it came at', async () => {
    const microphone = listenToRecorder();
    const take = await startTake();
    microphone.speak([0.1, 0.2]);
    microphone.speak([0.3]);
    const { samples, sampleRate } = await take.stop();
    expect(Array.from(samples)).toEqual([
      expect.closeTo(0.1),
      expect.closeTo(0.2),
      expect.closeTo(0.3),
    ]);
    expect(sampleRate).toBe(48_000);
  });

  it('lets the microphone in while it records, and plays as a music app after', async () => {
    listenToRecorder();
    const configure = jest.spyOn(AudioManager, 'setSystemOptions');
    const take = await startTake();
    expect(configure).toHaveBeenLastCalledWith({
      ios: expect.objectContaining({ category: 'playAndRecord' }),
    });
    await take.stop();
    expect(configure).toHaveBeenLastCalledWith({
      ios: expect.objectContaining({ category: 'playback' }),
    });
  });

  it('keeps only the start of a take left running', async () => {
    const microphone = listenToRecorder();
    const take = await startTake();
    const second = Array.from({ length: 100 }, () => 0.5);
    for (let chunk = 0; chunk < 10; chunk++) microphone.speak(second, 100);
    const { samples } = await take.stop();
    expect(samples).toHaveLength(600);
  });

  it('says why it cannot record, and gives the session back', async () => {
    listenToRecorder();
    jest
      .spyOn(AudioRecorder.prototype, 'start')
      .mockResolvedValue({ status: 'error', message: 'No microphone' });
    const configure = jest.spyOn(AudioManager, 'setSystemOptions');
    await expect(startTake()).rejects.toThrow(new MicrophoneError('No microphone'));
    expect(configure).toHaveBeenLastCalledWith({
      ios: expect.objectContaining({ category: 'playback' }),
    });
  });
});
