import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';

import { writeSongCode } from '@/domain/csharp/writeSongCode';
import { READ_DELAY_MS, useCodeEditing } from '@/features/studio/code/useCodeEditing';

import { songFrom } from '../../../domain/editing/songFrom';

const CODE = writeSongCode(
  songFrom('var song = new Song();', 'var kick = song.Drum(Drums.Kick808, "x...............");'),
);

const renderEditing = () => {
  const onRead = jest.fn();
  return renderHook(() => useCodeEditing({ initialText: CODE, onRead })).then((view) => ({
    ...view,
    onRead,
  }));
};

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('useCodeEditing', () => {
  it('reads the code once typing pauses, and passes the song on', async () => {
    const { result, onRead } = await renderEditing();
    const faster = CODE.replace('bpm: 120', 'bpm: 140');
    await act(() => result.current.change(faster));
    expect(result.current.text).toBe(faster);
    expect(onRead).not.toHaveBeenCalled();

    await act(() => jest.advanceTimersByTime(READ_DELAY_MS));
    expect(onRead).toHaveBeenCalledTimes(1);
    expect(onRead.mock.lastCall?.[0]).toMatchObject({ bpm: 140 });
    expect(result.current.problem).toBeUndefined();
  });

  it('says what is wrong with code that does not read, and passes nothing on', async () => {
    const { result, onRead } = await renderEditing();
    await act(() => result.current.change(CODE.replace('Kick808', 'Kik808')));
    await act(() => jest.advanceTimersByTime(READ_DELAY_MS));
    expect(onRead).not.toHaveBeenCalled();
    expect(result.current.problem).toMatchObject({ line: 6 });
  });

  it('reads at once when editing finishes, and straightens curly quotes', async () => {
    const { result, onRead } = await renderEditing();
    await act(() =>
      result.current.change(CODE.replace('"x..............."', '“x...x...........”')),
    );
    expect(result.current.text).toContain('"x...x..........."');
    await act(() => {
      expect(result.current.finish()).toBe(true);
    });
    expect(onRead).toHaveBeenCalledTimes(1);

    // Nothing was typed since, so there is nothing more to read.
    await act(() => {
      expect(result.current.finish()).toBe(true);
    });
    expect(onRead).toHaveBeenCalledTimes(1);
  });

  it('says that code with a mistake does not read, until it is put right', async () => {
    const { result } = await renderEditing();
    await act(() => result.current.change(CODE.replace('Kick808', 'Kik808')));
    await act(() => {
      expect(result.current.finish()).toBe(false);
    });
    await act(() => {
      expect(result.current.finish()).toBe(false);
    });
    await act(() => result.current.change(CODE));
    await act(() => {
      expect(result.current.finish()).toBe(true);
    });
  });
});
