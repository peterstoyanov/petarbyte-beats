import { describe, expect, it } from '@jest/globals';
import { act, render, screen } from '@testing-library/react-native';

import { Scenery } from '@/features/look/scenery/Scenery';
import type { ThemeStore } from '@/storage/themeFile';
import { ThemeProvider } from '@/theme/ThemeProvider';
import type { ThemeId } from '@/domain/look/themeIds';

const storeWith = (id: ThemeId): ThemeStore => ({ load: async () => id, save: async () => {} });

const renderIn = async (id: ThemeId) => {
  await render(
    <ThemeProvider store={storeWith(id)}>
      <Scenery />
    </ThemeProvider>,
  );
  await act(async () => {});
};

const HIDDEN = { includeHiddenElements: true } as const;

describe('Scenery', () => {
  it('paints the sun and the grid behind Synthwave', async () => {
    await renderIn('synth');
    expect(screen.getByTestId('synth-scenery', HIDDEN)).toBeOnTheScreen();
  });

  it('paints the sun, the sea and the palms behind Neon Coast', async () => {
    await renderIn('coast');
    expect(screen.getByTestId('coast-scenery', HIDDEN)).toBeOnTheScreen();
  });

  it.each(['os', 'amber', 'dos', 'beige', 'modern'] as const)(
    'paints nothing behind %s',
    async (id) => {
      await renderIn(id);
      expect(screen.queryByTestId('synth-scenery', HIDDEN)).toBeNull();
      expect(screen.queryByTestId('coast-scenery', HIDDEN)).toBeNull();
    },
  );
});
