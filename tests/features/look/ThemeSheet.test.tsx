import { describe, expect, it } from '@jest/globals';
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react-native';
import type { FC, PropsWithChildren } from 'react';

import { ThemeSheet } from '@/features/look/ThemeSheet';
import { useThemeSheet } from '@/features/look/useThemeSheet';
import type { ThemeStore } from '@/storage/themeFile';
import { ThemeProvider } from '@/theme/ThemeProvider';
import type { ThemeId } from '@/domain/look/themeIds';

const noSavedTheme: ThemeStore = { load: async () => undefined, save: async () => {} };

describe('ThemeSheet', () => {
  it("shows the web studio's seven looks, the one drawn checked", async () => {
    const picked: ThemeId[] = [];
    await render(
      <ThemeSheet
        isVisible
        currentId="amber"
        onPick={(id) => picked.push(id)}
        onClose={() => {}}
      />,
    );
    expect(screen.getAllByRole('radio')).toHaveLength(7);
    expect(screen.getByRole('radio', { name: /^Amber/, checked: true })).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('radio', { name: /^Synthwave/ }));
    expect(picked).toEqual(['synth']);
  });
});

describe('useThemeSheet', () => {
  it('draws the look picked at once and keeps the sheet open until closed', async () => {
    const Wrapper: FC<PropsWithChildren> = ({ children }) => {
      return <ThemeProvider store={noSavedTheme}>{children}</ThemeProvider>;
    };
    const { result } = await renderHook(() => useThemeSheet(), { wrapper: Wrapper });
    await act(() => result.current.show());
    await act(() => result.current.pick('coast'));
    expect(result.current).toMatchObject({ isShown: true, currentId: 'coast' });

    await act(() => result.current.close());
    expect(result.current.isShown).toBe(false);
  });
});
