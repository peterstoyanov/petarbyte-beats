import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { PropsWithChildren } from 'react';

import { DraftProvider, useDraftActions, useDraftState } from '@/features/draft/DraftProvider';
import type { DraftStore } from '@/storage/draftFile';

import { memoryDraftStore } from '../../support/memoryDraftStore';

const useDraft = () => ({ draft: useDraftState(), ...useDraftActions() });

const renderDraft = (store: DraftStore) =>
  renderHook(() => useDraft(), {
    wrapper: ({ children }: PropsWithChildren) => (
      <DraftProvider store={store}>{children}</DraftProvider>
    ),
  });

/** A promise the test settles when it chooses. */
const deferred = <Value,>() => {
  let settle: (value: Value) => void = () => {};
  const promise = new Promise<Value>((resolve) => {
    settle = resolve;
  });
  return { promise, settle };
};

afterEach(() => {
  jest.restoreAllMocks();
});

describe('DraftProvider', () => {
  it('loads the saved song when the app starts', async () => {
    const { result } = await renderDraft(memoryDraftStore('var song = new Song();').store);
    await waitFor(() =>
      expect(result.current.draft).toEqual({ status: 'ready', code: 'var song = new Song();' }),
    );
  });

  it('is ready with no song when none was saved', async () => {
    const { result } = await renderDraft(memoryDraftStore().store);
    await waitFor(() => expect(result.current.draft).toEqual({ status: 'ready', code: undefined }));
  });

  it('keeps a saved song on screen and in the store', async () => {
    const { store, saved } = memoryDraftStore();
    const { result } = await renderDraft(store);
    await act(async () => result.current.saveDraft('var song = new Song(bpm: 90);'));
    expect(result.current.draft).toEqual({
      status: 'ready',
      code: 'var song = new Song(bpm: 90);',
    });
    expect(saved).toEqual(['var song = new Song(bpm: 90);']);
  });

  it('writes one save at a time, so the newest song is the one kept', async () => {
    const slow = deferred<void>();
    const written: string[] = [];
    const store: DraftStore = {
      load: async () => undefined,
      save: async (code) => {
        if (code === 'old') await slow.promise;
        written.push(code);
      },
      discard: async () => {},
    };
    const { result } = await renderDraft(store);
    await act(async () => {
      result.current.saveDraft('old');
      result.current.saveDraft('new');
    });
    await act(async () => slow.settle());
    expect(written).toEqual(['old', 'new']);
  });

  it('keeps a song saved while the old one still loads', async () => {
    const slowLoad = deferred<string | undefined>();
    const store: DraftStore = {
      load: () => slowLoad.promise,
      save: async () => {},
      discard: async () => {},
    };
    const { result } = await renderDraft(store);
    await act(async () => result.current.saveDraft('newer'));
    await act(async () => slowLoad.settle('older'));
    expect(result.current.draft).toEqual({ status: 'ready', code: 'newer' });
  });

  it('forgets a discarded song', async () => {
    const { store, state } = memoryDraftStore('var song = new Song();');
    const { result } = await renderDraft(store);
    await act(async () => result.current.discardDraft());
    expect(result.current.draft).toEqual({ status: 'ready', code: undefined });
    expect(state.current).toBeUndefined();
  });

  it('starts with no song when the saved one cannot be read', async () => {
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    const broken: DraftStore = {
      load: () => Promise.reject(new Error('Unreadable')),
      save: () => Promise.resolve(),
      discard: () => Promise.resolve(),
    };
    const { result } = await renderDraft(broken);
    await waitFor(() => expect(result.current.draft).toEqual({ status: 'ready', code: undefined }));
  });

  it('carries on, and says so in the log, when the song cannot be saved', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const full: DraftStore = {
      load: () => Promise.resolve(undefined),
      save: () => Promise.reject(new Error('Disk full')),
      discard: () => Promise.resolve(),
    };
    const { result } = await renderDraft(full);
    await act(async () => result.current.saveDraft('one'));
    await act(async () => result.current.saveDraft('two'));
    expect(result.current.draft).toEqual({ status: 'ready', code: 'two' });
    expect(warn).toHaveBeenCalledTimes(2);
  });
});
