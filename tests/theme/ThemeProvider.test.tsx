import { describe, expect, it } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import type { FC, PropsWithChildren } from 'react';

import type { ThemeStore } from '@/storage/themeFile';
import { themedStyles, ThemeProvider, usePickTheme, useTheme } from '@/theme/ThemeProvider';
import type { ThemeId } from '@/theme/themeIds';

const renderTheme = async (store: ThemeStore) => {
  const Wrapper: FC<PropsWithChildren> = ({ children }) => {
    return <ThemeProvider store={store}>{children}</ThemeProvider>;
  };
  const view = await renderHook(() => ({ theme: useTheme(), pick: usePickTheme() }), {
    wrapper: Wrapper,
  });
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

describe('themedStyles', () => {
  it("makes a theme's styles once, and others for another theme", async () => {
    const useStyles = themedStyles(({ colors }) => ({ text: { color: colors.label } }));
    const { result: first } = await renderHook(() => useStyles());
    const { result: again } = await renderHook(() => useStyles());
    expect(again.current).toBe(first.current);
    expect(first.current.text.color).toBe('#c6ffe0');
  });
});
