import { requireOptionalNativeModule } from 'expo';

/** The app's own native module, in modules/beat-video. */
type BeatVideoModule = {
  readonly render: (scene: object, audioUri: string, outputUri: string) => Promise<void>;
};

/** Thrown where the app was built without the video module, as on the web or in Expo Go. */
export class VideoUnavailableError extends Error {
  constructor() {
    super('This build of the app cannot make videos.');
    this.name = 'VideoUnavailableError';
  }
}

/**
 * Encodes a video on the phone: the frames painted from the scene, a VideoScene as the domain works
 * it out, and the WAV at audioUri laid under them, written as an MP4 to outputUri.
 */
export const encodeVideo = async (
  scene: object,
  audioUri: string,
  outputUri: string,
): Promise<void> => {
  const beatVideo = requireOptionalNativeModule<BeatVideoModule>('BeatVideo');
  if (beatVideo === null) throw new VideoUnavailableError();
  await beatVideo.render(scene, audioUri, outputUri);
};
