import {
  AudioBufferSource,
  BufferTarget,
  CanvasSource,
  Mp4OutputFormat,
  Output,
  Quality,
} from 'mediabunny';

import { FRAMES_PER_SECOND } from './film';

/**
 * As YouTube asks a 1080p upload to be: H.264 High profile, a key frame every second or so, AAC
 * sound, and the index at the front of the file, so it plays while it uploads. The bitrates are
 * above YouTube's own, which encodes the film again.
 */
const VIDEO = { codec: 'avc1.640028', bitsPerSecond: 16_000_000, keyFrameSeconds: 1 } as const;
const SOUND_BITS_PER_SECOND = 256_000;

/** Encodes the frames drawn on a canvas, one by one, and the film's sound, into an MP4. */
export type Encoder = {
  /** Adds the frame on the canvas now, at a time in the film. */
  readonly addFrame: (time: number) => Promise<void>;
  /** Writes the sound and closes the file, giving its bytes. */
  readonly finish: (sound: AudioBuffer) => Promise<ArrayBuffer>;
};

export const createEncoder = async (canvas: HTMLCanvasElement): Promise<Encoder> => {
  const target = new BufferTarget();
  const output = new Output({ format: new Mp4OutputFormat({ fastStart: 'in-memory' }), target });
  const video = new CanvasSource(canvas, {
    codec: 'avc',
    fullCodecString: VIDEO.codec,
    quality: new Quality(VIDEO.bitsPerSecond),
    keyFrameInterval: VIDEO.keyFrameSeconds,
    latencyMode: 'quality',
  });
  const sound = new AudioBufferSource({
    codec: 'aac',
    quality: new Quality(SOUND_BITS_PER_SECOND),
  });
  output.addVideoTrack(video, { frameRate: FRAMES_PER_SECOND });
  output.addAudioTrack(sound);
  await output.start();
  return {
    addFrame: (time) => video.add(time, 1 / FRAMES_PER_SECOND),
    finish: async (buffer) => {
      await sound.add(buffer);
      await output.finalize();
      if (target.buffer === null) throw new Error('The film was encoded to nothing.');
      return target.buffer;
    },
  };
};
