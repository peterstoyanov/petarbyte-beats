import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import type { PropsWithChildren } from 'react';
import { AppState, type AppStateStatus } from 'react-native';

import { writeSongCode } from '@/domain/csharp/writeSongCode';
import type { Song } from '@/domain/song/types';
import { DraftProvider } from '@/features/draft/DraftProvider';
import { AUTOSAVE_DELAY_MS, useAutosave } from '@/features/studio/useAutosave';

import { songFrom } from '../../domain/editing/songFrom';
import { memoryDraftStore } from '../../support/memoryDraftStore';

const OPENED = songFrom('var song = new Song(bpm: 120);');
const FASTER = { ...OPENED, bpm: 130 };
const FASTEST = { ...OPENED, bpm: 140 };

const renderAutosave = async () => {
  const { store, saved } = memoryDraftStore();
  const view = await renderHook(({ song }: { song: Song }) => useAutosave(song), {
    initialProps: { song: OPENED },
    wrapper: ({ children }: PropsWithChildren) => (
      <DraftProvider store={store}>{children}</DraftProvider>
    ),
  });
  return { ...view, saved };
};

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('useAutosave', () => {
  it('saves nothing for a song only opened', async () => {
    const { saved } = await renderAutosave();
    await act(() => jest.advanceTimersByTime(AUTOSAVE_DELAY_MS * 2));
    expect(saved).toEqual([]);
  });

  it('saves the code once edits pause, the last edit only', async () => {
    const { rerender, saved } = await renderAutosave();
    await rerender({ song: FASTER });
    await act(() => jest.advanceTimersByTime(AUTOSAVE_DELAY_MS / 2));
    await rerender({ song: FASTEST });
    await act(() => jest.advanceTimersByTime(AUTOSAVE_DELAY_MS));
    expect(saved).toEqual([writeSongCode(FASTEST)]);
  });

  it('saves an edit undone back to the song as it opened', async () => {
    const { rerender, saved } = await renderAutosave();
    await rerender({ song: FASTER });
    await act(() => jest.advanceTimersByTime(AUTOSAVE_DELAY_MS));
    await rerender({ song: OPENED });
    await act(() => jest.advanceTimersByTime(AUTOSAVE_DELAY_MS));
    expect(saved.at(-1)).toBe(writeSongCode(OPENED));
  });

  it('saves nothing for an edit undone before it was saved', async () => {
    const { rerender, saved } = await renderAutosave();
    await rerender({ song: FASTER });
    await act(() => jest.advanceTimersByTime(AUTOSAVE_DELAY_MS / 2));
    await rerender({ song: OPENED });
    await act(() => jest.advanceTimersByTime(AUTOSAVE_DELAY_MS * 2));
    expect(saved).toEqual([]);
  });

  it('saves an edit still waiting when the studio closes', async () => {
    const { rerender, unmount, saved } = await renderAutosave();
    await rerender({ song: FASTER });
    await unmount();
    expect(saved).toEqual([writeSongCode(FASTER)]);
  });

  it('saves an edit still waiting when the app goes to the background', async () => {
    let listener: (state: AppStateStatus) => void = () => {};
    jest.spyOn(AppState, 'addEventListener').mockImplementation((_type, handler) => {
      listener = handler;
      return { remove: () => {} };
    });
    const { rerender, saved } = await renderAutosave();
    await rerender({ song: FASTER });
    await act(() => listener('background'));
    expect(saved).toEqual([writeSongCode(FASTER)]);

    // The timer it replaced does not save the same song again.
    await act(() => jest.advanceTimersByTime(AUTOSAVE_DELAY_MS));
    expect(saved).toHaveLength(1);
  });
});
