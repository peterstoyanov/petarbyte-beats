import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import type { FC, PropsWithChildren } from 'react';

import { findTheme, type ClassicTheme } from '@/domain/classics/classics';
import { ClassicsProvider, useClassicsProgress } from '@/features/classics/ClassicsProvider';
import type { ClassicsStore } from '@/storage/classicsFile';

import { memoryClassicsStore } from '../../support/memoryClassicsStore';

const themeWithId = (id: string): ClassicTheme => {
  const theme = findTheme(id);
  if (theme === undefined) throw new Error(`No theme ${id}.`);
  return theme;
};

const renderProgress = async (store: ClassicsStore) => {
  const Wrapper: FC<PropsWithChildren> = ({ children }) => {
    return <ClassicsProvider store={store}>{children}</ClassicsProvider>;
  };
  return renderHook(() => useClassicsProgress(), { wrapper: Wrapper });
};

afterEach(() => {
  jest.restoreAllMocks();
});

describe('ClassicsProvider', () => {
  it('reads the stars earned, and saves each new one once', async () => {
    const { store, saved } = memoryClassicsStore({ 'mozart-40': ['listen'], gone: ['play'] });
    const { result } = await renderProgress(store);
    await act(async () => {});
    expect(result.current.progress).toEqual({ 'mozart-40': ['listen'] });

    await act(async () => result.current.earn(themeWithId('mozart-40'), 'code'));
    await act(async () => result.current.earn(themeWithId('mozart-40'), 'code'));
    expect(result.current.progress).toEqual({ 'mozart-40': ['listen', 'code'] });
    expect(saved).toEqual([{ 'mozart-40': ['listen', 'code'] }]);
  });

  it('keeps a star earned before the file is read along with those in it', async () => {
    let finishLoading: (saved: unknown) => void = () => {};
    const saved: unknown[] = [];
    const store: ClassicsStore = {
      load: () =>
        new Promise((resolve) => {
          finishLoading = resolve;
        }),
      save: async (progress) => {
        saved.push(progress);
      },
    };
    const { result } = await renderProgress(store);
    await act(async () => result.current.earn(themeWithId('haydn-94-surprise'), 'play'));
    expect(saved).toEqual([]);

    await act(async () => finishLoading({ 'haydn-94-surprise': ['listen'] }));
    expect(saved).toEqual([{ 'haydn-94-surprise': ['listen', 'play'] }]);
  });

  it('carries on without the stars when the file cannot be read or written', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const store: ClassicsStore = {
      load: () => Promise.reject(new Error('unreadable')),
      save: () => Promise.reject(new Error('full')),
    };
    const { result } = await renderProgress(store);
    await act(async () => {});
    await act(async () => result.current.earn(themeWithId('mozart-40'), 'listen'));
    expect(result.current.progress).toEqual({ 'mozart-40': ['listen'] });
    expect(warn).toHaveBeenCalledWith(
      expect.stringMatching(/could not be read/),
      expect.any(Error),
    );
    expect(warn).toHaveBeenCalledWith(
      expect.stringMatching(/could not be saved/),
      expect.any(Error),
    );
  });

  it('needs a provider above it', async () => {
    await expect(renderHook(() => useClassicsProgress())).rejects.toThrow(/ClassicsProvider/);
  });
});
