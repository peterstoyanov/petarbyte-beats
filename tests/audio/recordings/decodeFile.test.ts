import { describe, expect, it, jest } from '@jest/globals';
import { AudioBuffer } from 'react-native-audio-api';

import { decodeFile } from '@/audio/recordings/decodeFile';

const mockDecode = jest.fn<(input: string) => Promise<AudioBuffer>>();

jest.mock('react-native-audio-api', () => ({
  ...jest.requireActual<object>('react-native-audio-api/mock'),
  decodeAudioData: (input: string) => mockDecode(input),
}));

describe('decodeFile', () => {
  it('mixes the channels of a sound file down to one', async () => {
    const stereo = new AudioBuffer({ numberOfChannels: 2, length: 3, sampleRate: 48_000 });
    const channels = [Float32Array.from([1, 0.5, 0]), Float32Array.from([0, 0.5, -1])];
    jest
      .spyOn(stereo, 'getChannelData')
      .mockImplementation((channel) => channels[channel] ?? new Float32Array(3));
    mockDecode.mockResolvedValue(stereo);

    const take = await decodeFile('file:///loop.wav');
    expect(mockDecode).toHaveBeenCalledWith('file:///loop.wav');
    expect(take.sampleRate).toBe(48_000);
    expect(Array.from(take.samples)).toEqual([0.5, 0.5, -0.5]);
  });
});
