import { decodeAudioData } from 'react-native-audio-api';

import type { Take } from '@/domain/recording/shapeTake';

/**
 * A sound file read into one channel of samples, its channels mixed down: WAV, AIFF, MP3, AAC or
 * M4A, as the phone's own decoders read them. Rejects a file that is not a sound.
 */
export const decodeFile = async (uri: string): Promise<Take> => {
  const sound = await decodeAudioData(uri);
  const samples = new Float32Array(sound.length);
  for (let channel = 0; channel < sound.numberOfChannels; channel++) {
    const data = sound.getChannelData(channel);
    for (let frame = 0; frame < samples.length; frame++) {
      samples[frame] = (samples[frame] ?? 0) + (data[frame] ?? 0) / sound.numberOfChannels;
    }
  }
  return { samples, sampleRate: sound.sampleRate };
};
