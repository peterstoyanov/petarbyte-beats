import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';

import { writeSongCode } from '@/domain/csharp/writeSongCode';
import { fromCSharp } from '@/domain/languages/translateCode';
import { READ_DELAY_MS, useCodeEditing } from '@/features/studio/code/useCodeEditing';

import { songFrom } from '../../../domain/editing/songFrom';

const CODE = writeSongCode(
  songFrom('var song = new Song();', 'var kick = song.Drum(Drums.Kick808, "x...............");'),
);

const renderEditing = () => {
  const onRead = jest.fn();
  return renderHook(() => useCodeEditing({ initialText: CODE, language: 'csharp', onRead })).then(
    (view) => ({
      ...view,
      onRead,
    }),
  );
};

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('useCodeEditing', () => {
  it('reads code typed in another language, and says what is wrong in its words', async () => {
    const onRead = jest.fn();
    const python = fromCSharp(CODE, 'python');
    const { result } = await renderHook(() =>
      useCodeEditing({ initialText: python, language: 'python', onRead }),
    );
    await act(() => result.current.change(python.replace('bpm=120', 'bpm=140')));
    await act(() => jest.advanceTimersByTime(READ_DELAY_MS));
    expect(onRead.mock.lastCall?.[0]).toMatchObject({ bpm: 140 });
    expect(onRead.mock.lastCall?.[1]).toMatchObject({ text: python.replace('bpm=120', 'bpm=140') });

    await act(() => result.current.change(python.replace('Drums.Kick808', 'Drums.Kick999')));
    await act(() => jest.advanceTimersByTime(READ_DELAY_MS));
    expect(result.current.problem?.message).toMatch(/^There is no Drums\.Kick999/);
  });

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

  it('reads at once when editing finishes, reading curly quotes as straight ones', async () => {
    const { result, onRead } = await renderEditing();
    const curly = CODE.replace('"x..............."', '“x...x...........”');
    await act(() => result.current.change(curly));
    // The text stays as typed, so the cursor never jumps.
    expect(result.current.text).toBe(curly);
    await act(() => {
      expect(result.current.tryFinish()).toBe('finished');
    });
    expect(onRead).toHaveBeenCalledTimes(1);

    // Nothing was typed since, so there is nothing more to read.
    await act(() => {
      expect(result.current.tryFinish()).toBe('finished');
    });
    expect(onRead).toHaveBeenCalledTimes(1);
  });

  it('says that code with a mistake does not read, until it is put right', async () => {
    const { result } = await renderEditing();
    await act(() => result.current.change(CODE.replace('Kick808', 'Kik808')));
    await act(() => {
      expect(result.current.tryFinish()).toBe('has-mistake');
    });
    await act(() => {
      expect(result.current.tryFinish()).toBe('has-mistake');
    });
    await act(() => result.current.change(CODE));
    await act(() => {
      expect(result.current.tryFinish()).toBe('finished');
    });
  });

  it('still reads code typed just before the editor closes', async () => {
    const { result, onRead, unmount } = await renderEditing();
    await act(() => result.current.change(CODE.replace('bpm: 120', 'bpm: 140')));
    await unmount();
    expect(onRead).toHaveBeenCalledTimes(1);
    expect(onRead.mock.lastCall?.[0]).toMatchObject({ bpm: 140 });
  });
});
