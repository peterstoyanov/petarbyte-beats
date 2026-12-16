import { describe, expect, it } from '@jest/globals';
import { act, render, screen } from '@testing-library/react-native';

import { CrtGlass } from '@/features/look/CrtGlass';
import type { ThemeStore } from '@/storage/themeFile';
import { ThemeProvider } from '@/theme/ThemeProvider';
import type { ThemeId } from '@/domain/look/themeIds';

const storeWith = (id: ThemeId): ThemeStore => ({ load: async () => id, save: async () => {} });

const renderIn = async (id: ThemeId) => {
  await render(
    <ThemeProvider store={storeWith(id)}>
      <CrtGlass />
    </ThemeProvider>,
  );
  await act(async () => {});
};

describe('CrtGlass', () => {
  it.each(['os', 'amber'] as const)("lays an old monitor's glass over the %s theme", async (id) => {
    await renderIn(id);
    expect(screen.getByTestId('crt-glass', { includeHiddenElements: true })).toBeOnTheScreen();
  });

  it.each(['dos', 'beige', 'synth', 'coast', 'modern'] as const)(
    'leaves the %s theme clear',
    async (id) => {
      await renderIn(id);
      expect(screen.queryByTestId('crt-glass', { includeHiddenElements: true })).toBeNull();
    },
  );
});
