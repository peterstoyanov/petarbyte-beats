import { AudioManager, AudioRecorder } from 'react-native-audio-api';

import { configureAudioSession } from '@/audio/player/audioSession';
import type { Take } from '@/domain/recording/shapeTake';

/** What the recorder is asked for: one channel at CD rate, in chunks of about 50 ms. */
const CAPTURE = { sampleRate: 44_100, bufferLength: 2048, channelCount: 1 } as const;

/** A take longer than this keeps only its start, so a forgotten take does not fill the memory. */
const MAX_TAKE_SECONDS = 6;

/** The microphone could not record: the system refused, or no microphone was there. */
export class MicrophoneError extends Error {
  override readonly name = 'MicrophoneError';
}

/** A take being recorded. */
export type TakeInProgress = {
  /** Stops recording and gives the sound, as it came from the microphone. */
  readonly stop: () => Promise<Take>;
};

/**
 * Asks to use the microphone, which the system asks the person once. Whether the app may record.
 */
export const askForMicrophone = async (): Promise<boolean> =>
  (await AudioManager.requestRecordingPermissions()) === 'Granted';

/**
 * Starts recording from the microphone. The sound stays in memory and goes nowhere until the app
 * saves it on the phone. While it records, the audio session allows the microphone, and after
 * it, the session plays again as a music app.
 */
export const startTake = async (): Promise<TakeInProgress> => {
  AudioManager.setSystemOptions({
    ios: { category: 'playAndRecord', mode: 'default', options: ['defaultToSpeaker'] },
  });
  const recorder = new AudioRecorder();
  const chunks: Float32Array[] = [];
  let sampleRate: number = CAPTURE.sampleRate;
  let length = 0;

  const listening = recorder.onAudioReady(CAPTURE, ({ buffer }) => {
    sampleRate = buffer.sampleRate;
    if (length >= MAX_TAKE_SECONDS * sampleRate) return;
    // The recorder reuses its buffer, so each chunk is copied before the next arrives.
    const chunk = buffer.getChannelData(0).slice();
    chunks.push(chunk);
    length += chunk.length;
  });
  const started = listening.status === 'success' ? await recorder.start() : listening;
  if (started.status === 'error') {
    recorder.clearOnAudioReady();
    configureAudioSession();
    throw new MicrophoneError(started.message);
  }

  return {
    stop: async () => {
      recorder.clearOnAudioReady();
      await recorder.stop();
      configureAudioSession();
      return { samples: joined(chunks, length), sampleRate };
    },
  };
};

const joined = (chunks: readonly Float32Array[], length: number): Float32Array => {
  const samples = new Float32Array(length);
  let offset = 0;
  for (const chunk of chunks) {
    samples.set(chunk, offset);
    offset += chunk.length;
  }
  return samples;
};
