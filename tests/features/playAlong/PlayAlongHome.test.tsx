import { describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react-native';

import { LEVELS, THEMES, type ClassicTheme } from '@/domain/classics/classics';
import { choiceLabel } from '@/domain/classics/quiz';
import type { GameScore } from '@/domain/playAlong/game';
import { PlayAlongHome } from '@/features/playAlong/PlayAlongHome';
import { usePlayAlongBests } from '@/features/playAlong/usePlayAlongBests';
import type { PlayAlongStore } from '@/storage/playAlongFile';

const first = (() => {
  const found = LEVELS[0]?.themes[0];
  if (found === undefined) throw new Error('No first theme.');
  return found;
})();

const SCORE: GameScore = {
  perfect: 5,
  good: 1,
  miss: 1,
  wrongKeys: 0,
  bestStreak: 5,
  accuracy: 0.85,
  stars: 2,
};

const memoryStore = (saved: unknown) => {
  const save = jest.fn<(bests: unknown) => Promise<void>>().mockResolvedValue();
  const store: PlayAlongStore = { load: () => Promise.resolve(saved), save };
  return { store, save };
};

describe('PlayAlongHome', () => {
  it('lists every theme by level, each with its best, and opens the one picked', async () => {
    const onOpenTheme = jest.fn<(theme: ClassicTheme) => void>();
    await render(
      <PlayAlongHome
        bests={{ [first.id]: { stars: 2, accuracy: 0.9 } }}
        onOpenTheme={onOpenTheme}
      />,
    );
    expect(screen.getAllByRole('header')).toHaveLength(LEVELS.length);
    const row = screen.getByRole('button', {
      name: `${choiceLabel(first, 'en')}, ${first.movement}`,
    });
    expect(row.props.accessibilityHint).toBe('Best: 2 of 3 stars');
    await fireEvent.press(row);
    expect(onOpenTheme).toHaveBeenCalledWith(first);
    expect(THEMES.length).toBeGreaterThan(50);
  });
});

describe('usePlayAlongBests', () => {
  it('reads the bests kept, and keeps a better one', async () => {
    const { store, save } = memoryStore({ [first.id]: { stars: 1, accuracy: 0.6 }, gone: {} });
    const { result } = await renderHook(() => usePlayAlongBests(store));
    await act(async () => {});
    expect(result.current.bests).toEqual({ [first.id]: { stars: 1, accuracy: 0.6 } });

    let isNew = false;
    await act(async () => {
      isNew = result.current.keep(first.id, SCORE);
    });
    expect(isNew).toBe(true);
    expect(save).toHaveBeenCalledWith({ [first.id]: { stars: 2, accuracy: 0.85 } });
    await act(async () => {
      isNew = result.current.keep(first.id, { ...SCORE, stars: 1 });
    });
    expect(isNew).toBe(false);
  });
});
