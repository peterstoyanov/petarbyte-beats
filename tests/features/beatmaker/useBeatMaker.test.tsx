import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import type { PropsWithChildren } from 'react';

import { PlayerProvider } from '@/audio/player/PlayerProvider';
import { SongPlayer } from '@/audio/player/songPlayer';
import { NO_TASTE, type BeatTaste } from '@/domain/beatmaker/beatTaste';
import { beatFingerprint } from '@/domain/beatmaker/makeBeat';
import { seededRandom } from '@/domain/beatmaker/seededRandom';
import { requireRecordingName } from '@/domain/song/ids';
import { useBeatMaker } from '@/features/beatmaker/useBeatMaker';
import type { BeatTasteStore } from '@/storage/beatTasteFile';

const RECORDINGS = {
  low: requireRecordingName('low-1'),
  snap: requireRecordingName('snap-1'),
  tick: requireRecordingName('tick-1'),
};

/** A taste kept in memory instead of a file. */
const memoryTasteStore = (initial: BeatTaste = NO_TASTE) => {
  const state = { current: initial };
  const store: BeatTasteStore = {
    load: () => Promise.resolve(state.current),
    save: (taste) => {
      state.current = taste;
      return Promise.resolve();
    },
    remove: () => {
      state.current = NO_TASTE;
      return Promise.resolve();
    },
  };
  return { store, state };
};

const wrapper = ({ children }: PropsWithChildren) => <PlayerProvider>{children}</PlayerProvider>;
const settle = () => act(async () => {});

const renderMaker = async (store = memoryTasteStore().store) => {
  const onOpen = jest.fn<(code: string) => void>();
  const play = jest.spyOn(SongPlayer.prototype, 'play').mockResolvedValue('playing');
  const stop = jest.spyOn(SongPlayer.prototype, 'stop').mockImplementation(() => {});
  const view = await renderHook(
    () => useBeatMaker({ recordings: RECORDINGS, onOpen, store, random: seededRandom(3) }),
    { wrapper },
  );
  await settle();
  return { ...view, onOpen, play, stop };
};

afterEach(() => {
  jest.restoreAllMocks();
});

describe('useBeatMaker', () => {
  it('makes a first beat of the recordings and plays it', async () => {
    const { result, play } = await renderMaker();
    const beat = result.current.beat;
    expect(beat?.number).toBe(1);
    expect(
      beat?.song.channels.map((channel) => channel.kind === 'drum' && channel.recording),
    ).toEqual(['low-1', 'snap-1', 'tick-1']);
    expect(result.current.isPlaying).toBe(true);
    expect(play).toHaveBeenCalledWith(
      expect.objectContaining({ song: beat?.song, mode: 'pattern' }),
    );
  });

  it('remembers the beats it made as heard', async () => {
    const { store, state } = memoryTasteStore();
    const { result } = await renderMaker(store);
    await act(() => result.current.again());
    expect(state.current.recent).toHaveLength(2);
  });

  it('makes another beat on again', async () => {
    const { result, play } = await renderMaker();
    const first = result.current.beat;
    await act(() => result.current.again());
    expect(result.current.beat?.number).toBe(2);
    expect(result.current.beat?.plan).not.toEqual(first?.plan);
    expect(play).toHaveBeenCalledTimes(2);
  });

  it('remembers a beat turned down, and makes another', async () => {
    const { store, state } = memoryTasteStore();
    const { result } = await renderMaker(store);
    const turnedDown = result.current.beat?.plan;
    await act(() => result.current.skip());
    expect(state.current.skipped.map((beat) => beat.fingerprint)).toEqual([
      turnedDown && beatFingerprint(turnedDown),
    ]);
    expect(result.current.beat?.number).toBe(2);
  });

  it('likes the beat and takes the like back', async () => {
    const { store, state } = memoryTasteStore();
    const { result } = await renderMaker(store);
    await act(() => result.current.toggleLike());
    expect(result.current.beat?.isLiked).toBe(true);
    expect(state.current.liked).toEqual([result.current.beat?.plan.recipe]);
    await act(() => result.current.toggleLike());
    expect(result.current.beat?.isLiked).toBe(false);
    expect(state.current.liked).toEqual([]);
  });

  it('stops and plays the beat again', async () => {
    const { result, play, stop } = await renderMaker();
    await act(() => result.current.togglePlay());
    expect(result.current.isPlaying).toBe(false);
    expect(stop).toHaveBeenCalled();
    await act(() => result.current.togglePlay());
    expect(result.current.isPlaying).toBe(true);
    expect(play).toHaveBeenCalledTimes(2);
  });

  it('stops playing and hands on the code of the beat to open', async () => {
    const { result, onOpen } = await renderMaker();
    await act(() => result.current.open());
    expect(result.current.isPlaying).toBe(false);
    expect(onOpen).toHaveBeenCalledWith(expect.stringContaining('low.Recording = "low-1";'));
  });

  it('shows the button as stopped when the beat fails to play', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    jest.spyOn(SongPlayer.prototype, 'play').mockRejectedValue(new Error('no audio'));
    const { result } = await renderHook(
      () =>
        useBeatMaker({
          recordings: RECORDINGS,
          onOpen: () => {},
          store: memoryTasteStore().store,
          random: seededRandom(3),
        }),
      { wrapper },
    );
    await settle();
    expect(result.current.isPlaying).toBe(false);
    expect(warn).toHaveBeenCalled();
  });

  it('makes beats with no taste when the saved one cannot be read, and says so', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const { store } = memoryTasteStore();
    const { result } = await renderMaker({
      ...store,
      load: () => Promise.reject(new Error('unreadable')),
      save: () => Promise.reject(new Error('full')),
    });
    expect(result.current.beat?.number).toBe(1);
    expect(warn).toHaveBeenCalledTimes(2);
  });

  it('stops the beat when the screen goes', async () => {
    const { unmount, stop } = await renderMaker();
    await unmount();
    expect(stop).toHaveBeenCalled();
  });
});
