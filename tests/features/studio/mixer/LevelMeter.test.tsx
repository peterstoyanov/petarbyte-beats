import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, render, screen } from '@testing-library/react-native';

import { LevelMeter } from '@/features/studio/mixer/LevelMeter';

const FRAME_MS = 16;

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('LevelMeter', () => {
  it('reads the level every frame while the song plays, and stops when it stops', async () => {
    const readLevel = jest.fn(() => 1);
    await render(<LevelMeter readLevel={readLevel} isActive color="red" />);
    await act(() => jest.advanceTimersByTime(FRAME_MS * 3));
    const reads = readLevel.mock.calls.length;
    expect(reads).toBeGreaterThanOrEqual(2);

    await screen.rerender(<LevelMeter readLevel={readLevel} isActive={false} color="red" />);
    await act(() => jest.advanceTimersByTime(FRAME_MS * 3));
    expect(readLevel).toHaveBeenCalledTimes(reads);
  });

  it('is hidden from screen readers', async () => {
    await render(<LevelMeter readLevel={() => 0} isActive={false} color="red" />);
    expect(screen.queryByTestId('level-meter')).not.toBeOnTheScreen();
    expect(screen.getByTestId('level-meter', { includeHiddenElements: true })).toBeOnTheScreen();
  });
});
