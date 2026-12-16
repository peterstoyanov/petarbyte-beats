import { describe, expect, it, jest } from '@jest/globals';
import { requireOptionalNativeModule } from 'expo';

import { encodeVideo, VideoUnavailableError } from '@/platform/videoEncoder';

jest.mock('expo', () => ({ requireOptionalNativeModule: jest.fn() }));

describe('encodeVideo', () => {
  it('hands the scene and the files to the native module', async () => {
    const render = jest.fn<(scene: object, audioUri: string, outputUri: string) => Promise<void>>(
      () => Promise.resolve(),
    );
    jest.mocked(requireOptionalNativeModule).mockReturnValue({ render });
    const scene = { width: 1080 };
    await encodeVideo(scene, 'file:///cache/beat.wav', 'file:///cache/beat.mp4');
    expect(requireOptionalNativeModule).toHaveBeenCalledWith('BeatVideo');
    expect(render).toHaveBeenCalledWith(scene, 'file:///cache/beat.wav', 'file:///cache/beat.mp4');
  });

  it('says so where the app was built without the module', async () => {
    jest.mocked(requireOptionalNativeModule).mockReturnValue(null);
    await expect(encodeVideo({}, 'a', 'b')).rejects.toBeInstanceOf(VideoUnavailableError);
  });
});
