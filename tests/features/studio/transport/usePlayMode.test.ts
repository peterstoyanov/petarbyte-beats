import { describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';

import { usePlayMode } from '@/features/studio/transport/usePlayMode';

import { songFrom } from '../../../domain/editing/songFrom';

const LOOP = songFrom('var song = new Song();');
const ARRANGED = songFrom(
  'var song = new Song();',
  'var verse = song.Pattern(bars: 1);',
  'song.Arrange(verse, verse);',
);

describe('usePlayMode', () => {
  it('opens a song with an arrangement in song mode, and one without in pattern mode', async () => {
    const arranged = await renderHook(() => usePlayMode(ARRANGED, () => {}));
    expect(arranged.result.current.mode).toBe('song');

    const looped = await renderHook(() => usePlayMode(LOOP, () => {}));
    expect(looped.result.current.mode).toBe('pattern');
  });

  it('fills the arrangement when song mode is chosen, and not for pattern mode', async () => {
    const fillArrangement = jest.fn();
    const { result } = await renderHook(() => usePlayMode(LOOP, fillArrangement));

    await act(() => result.current.chooseMode('song'));
    expect(result.current.mode).toBe('song');
    expect(fillArrangement).toHaveBeenCalledTimes(1);

    await act(() => result.current.chooseMode('pattern'));
    expect(result.current.mode).toBe('pattern');
    expect(fillArrangement).toHaveBeenCalledTimes(1);
  });
});
