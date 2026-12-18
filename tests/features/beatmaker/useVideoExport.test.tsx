import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';

import * as rendering from '@/audio/export/renderSong';
import { beatSong, planBeat } from '@/domain/beatmaker/makeBeat';
import type { VideoScene } from '@/domain/export/videoScene';
import { requireRecordingName } from '@/domain/song/ids';
import { useVideoExport } from '@/features/beatmaker/useVideoExport';
import { shareSavedFile, SharingUnavailableError, writeToCache } from '@/platform/shareFile';
import { encodeVideo, VideoUnavailableError } from '@/platform/videoEncoder';

jest.mock('@/platform/shareFile', () => ({
  ...jest.requireActual<object>('@/platform/shareFile'),
  writeToCache: jest.fn((name: string) => Promise.resolve(`file:///cache/${name}`)),
  cacheUri: (name: string) => `file:///cache/${name}`,
  shareSavedFile: jest.fn(() => Promise.resolve()),
}));
jest.mock('@/platform/videoEncoder', () => ({
  ...jest.requireActual<object>('@/platform/videoEncoder'),
  encodeVideo: jest.fn(() => Promise.resolve()),
}));

const PLAN = planBeat({ style: 'lofi', seed: 2 });
const SONG = beatSong(PLAN, { low: requireRecordingName('low-1') });
const settle = () => act(async () => {});
const RENDERED = { channels: [new Float32Array(10)], sampleRate: 44_100 };

/** A render the test finishes when it says. */
const pendingRender = () => {
  let finish: () => void = () => {};
  const render = jest.spyOn(rendering, 'renderSong').mockReturnValue(
    new Promise((resolve) => {
      finish = () => resolve(RENDERED);
    }),
  );
  return { render, finish: () => act(async () => finish()) };
};

const renderExport = async (song = SONG, recipe = PLAN.recipe) => {
  const render = jest.spyOn(rendering, 'renderSong').mockResolvedValue(RENDERED);
  const view = await renderHook(() => useVideoExport({ song, recipe, hookIndex: PLAN.hookIndex }));
  return { ...view, render };
};

afterEach(() => {
  jest.clearAllMocks();
  jest.restoreAllMocks();
});

describe('useVideoExport', () => {
  it('renders the looped hook, encodes the video over it and shares it', async () => {
    const { result } = await renderExport();
    const { render, finish } = pendingRender();
    await act(() => result.current.make());
    expect(result.current.isMaking).toBe(true);
    await finish();

    const looped = render.mock.lastCall?.[0];
    expect(looped?.arrangement.length).toBeGreaterThan(1);
    expect(new Set(looped?.arrangement)).toEqual(new Set(['hook']));
    expect(writeToCache).toHaveBeenCalledWith('petarbyte-beat-video.wav', expect.any(Uint8Array));
    const [scene, audioUri, outputUri] = jest.mocked(encodeVideo).mock.lastCall ?? [];
    expect((scene as VideoScene).texts.map((line) => line.text)).toEqual(
      expect.arrayContaining(['Lo-fi', `${SONG.bpm} BPM · ${SONG.key}`, 'KICK', 'LEAD']),
    );
    expect([audioUri, outputUri]).toEqual([
      'file:///cache/petarbyte-beat-video.wav',
      'file:///cache/petarbyte-beat.mp4',
    ]);
    expect(shareSavedFile).toHaveBeenCalledWith(
      expect.objectContaining({ uri: 'file:///cache/petarbyte-beat.mp4', mimeType: 'video/mp4' }),
    );
    expect(result.current.isMaking).toBe(false);
    expect(result.current.problem).toBeUndefined();
  });

  it('names the video after the song its beat is, with the genre under the name', async () => {
    const { result } = await renderExport(SONG, { style: 'lofi', seed: 49 });
    await act(() => result.current.make());
    const [scene] = jest.mocked(encodeVideo).mock.lastCall ?? [];
    expect((scene as VideoScene).texts.map((line) => line.text)).toEqual(
      expect.arrayContaining(['Sunday Music Box', `Lo-fi · ${SONG.bpm} BPM · ${SONG.key}`]),
    );
  });

  it('makes one video at a time, and none without a beat', async () => {
    const { result, render } = await renderExport();
    await act(() => {
      result.current.make();
      result.current.make();
    });
    await settle();
    expect(render).toHaveBeenCalledTimes(1);

    const empty = await renderHook(() =>
      useVideoExport({ song: undefined, recipe: undefined, hookIndex: undefined }),
    );
    await act(() => empty.result.current.make());
    expect(render).toHaveBeenCalledTimes(1);
  });

  it.each([
    [new VideoUnavailableError(), 'This build of the app cannot make videos.'],
    [new SharingUnavailableError(), 'This device has no way to share a file.'],
    [new Error('The encoder failed'), 'The video could not be made. Try again.'],
  ])('says what went wrong: %s', async (error, problem) => {
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    jest.mocked(encodeVideo).mockRejectedValueOnce(error);
    const { result } = await renderExport();
    await act(() => result.current.make());
    await settle();
    expect(result.current.problem).toBe(problem);
    expect(result.current.isMaking).toBe(false);
  });

  it('opens no share sheet once the screen has gone', async () => {
    const { result, unmount } = await renderExport();
    const { finish } = pendingRender();
    await act(() => result.current.make());
    await unmount();
    await finish();
    expect(shareSavedFile).not.toHaveBeenCalled();
  });
});
