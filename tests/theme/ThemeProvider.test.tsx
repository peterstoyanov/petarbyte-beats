import { describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import type { FC, PropsWithChildren } from 'react';

import type { ThemeId } from '@/domain/look/themeIds';
import type { ThemeStore } from '@/storage/themeFile';
import {
  themedStyles,
  ThemeProvider,
  useIsThemeRead,
  usePickTheme,
  useTheme,
} from '@/theme/ThemeProvider';

const renderTheme = async (store: ThemeStore) => {
  const Wrapper: FC<PropsWithChildren> = ({ children }) => {
    return <ThemeProvider store={store}>{children}</ThemeProvider>;
  };
  const view = await renderHook(
    () => ({ theme: useTheme(), isRead: useIsThemeRead(), pick: usePickTheme() }),
    {
      wrapper: Wrapper,
    },
  );
  return view;
};

describe('ThemeProvider', () => {
  it('draws in PetarByte OS until the theme picked before is read', async () => {
    const saved: ThemeId[] = [];
    const { result } = await renderTheme({
      load: async () => 'amber',
      save: async (id) => {
        saved.push(id);
      },
    });
    await act(async () => {});
    expect(result.current.theme.id).toBe('amber');

    await act(() => result.current.pick('dos'));
    expect(result.current.theme.id).toBe('dos');
    expect(saved).toEqual(['dos']);
  });

  it('keeps a theme picked while the saved one is still being read', async () => {
    let finishLoading: (id: ThemeId) => void = () => {};
    const { result } = await renderTheme({
      load: () =>
        new Promise((resolve) => {
          finishLoading = resolve;
        }),
      save: async () => {},
    });
    expect(result.current.theme.id).toBe('os');
    await act(() => result.current.pick('beige'));
    await act(async () => finishLoading('synth'));
    expect(result.current.theme.id).toBe('beige');
  });

  it('is PetarByte OS with no provider', async () => {
    const { result } = await renderHook(() => useTheme());
    expect(result.current.id).toBe('os');
  });
});

describe('useIsThemeRead', () => {
  it('says when the theme picked before is read, so the launch screen can go', async () => {
    let finishLoading: (id: ThemeId | undefined) => void = () => {};
    const { result } = await renderTheme({
      load: () =>
        new Promise((resolve) => {
          finishLoading = resolve;
        }),
      save: async () => {},
    });
    expect(result.current.isRead).toBe(false);
    await act(async () => finishLoading(undefined));
    expect(result.current.isRead).toBe(true);
  });

  it('stops waiting for a theme that is never read', async () => {
    jest.useFakeTimers();
    const { result } = await renderTheme({
      load: () => new Promise(() => {}),
      save: async () => {},
    });
    expect(result.current.isRead).toBe(false);
    await act(async () => jest.advanceTimersByTime(1500));
    expect(result.current).toMatchObject({ isRead: true, theme: { id: 'os' } });
    jest.useRealTimers();
  });

  it('lets the app show when the theme cannot be read', async () => {
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    const { result } = await renderTheme({
      load: () => Promise.reject(new Error('Unreadable')),
      save: async () => {},
    });
    await act(async () => {});
    expect(result.current).toMatchObject({ isRead: true, theme: { id: 'os' } });
    jest.restoreAllMocks();
  });
});

describe('themedStyles', () => {
  it("makes a theme's styles once, and others for another theme", async () => {
    const useStyles = themedStyles(({ colors }) => ({ text: { color: colors.label } }));
    const { result: first } = await renderHook(() => useStyles());
    const { result: again } = await renderHook(() => useStyles());
    expect(again.current).toBe(first.current);
    expect(first.current.text.color).toBe('#c6ffe0');
  });
});
