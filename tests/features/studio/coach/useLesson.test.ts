import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';

import type { Song } from '@/domain/song/types';
import { useLesson } from '@/features/studio/coach/useLesson';

import { songFrom } from '../../../domain/editing/songFrom';

const OWN_BEAT = songFrom('var song = new Song(bpm: 100);', 'var kick = song.Drum(Drums.Kick909);');

/** A studio around the lesson: its beat changes when the lesson puts one in. */
const renderLesson = async () => {
  const studio = {
    play: jest.fn<() => void>(),
    stepBy: jest.fn<(move: 1 | -1) => void>(),
    showView: jest.fn(),
    markDone: jest.fn<(lesson: number) => void>(),
  };
  let song: Song = OWN_BEAT;
  const view = await renderHook(
    ({ beat, isPlaying }: { beat: Song; isPlaying: boolean }) =>
      useLesson({
        ...studio,
        context: { song: beat, pattern: beat.patterns[0] },
        isPlaying,
        replaceSong: (next) => {
          song = next;
        },
      }),
    { initialProps: { beat: song, isPlaying: false } },
  );
  /** Shows the studio's latest beat to the lesson, as the studio redraws. */
  const redraw = async (isPlaying = false) => view.rerender({ beat: song, isPlaying });
  return { ...view, studio, redraw };
};

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('useLesson', () => {
  it('opens the lesson beat and moves on once the beat is as the step asks', async () => {
    const { result, redraw } = await renderLesson();
    await act(() => result.current.start(0));
    await redraw();
    expect(result.current.state).toMatchObject({ kind: 'step', place: { lesson: 0, step: 0 } });

    await act(() => result.current.help());
    await redraw();
    expect(result.current.state).toMatchObject({
      kind: 'step',
      place: { lesson: 0, step: 1 },
      isFreshlyPassed: true,
    });
    await redraw(true);
    expect(result.current.state).toMatchObject({ place: { lesson: 0, step: 2 } });
  });

  it('steps four times for the person, each step counting, slowly enough to hear', async () => {
    const { result, redraw, studio } = await renderLesson();
    await act(() => result.current.start(2));
    await redraw();
    await act(() => result.current.help());
    await redraw();
    await act(() => result.current.help());
    expect(studio.stepBy).not.toHaveBeenCalled();
    await act(() => jest.advanceTimersByTime(3 * 350));
    expect(studio.stepBy).toHaveBeenCalledTimes(4);
    expect(result.current.state).toMatchObject({ place: { lesson: 2, step: 2 } });
  });

  it('keeps a finished lesson as done, and stops when asked', async () => {
    const { result, redraw, studio } = await renderLesson();
    await act(() => result.current.start(1));
    await redraw();
    await act(() => result.current.help());
    await redraw();
    await act(() => result.current.help());
    await redraw();
    await act(() => result.current.next());
    expect(result.current.state).toEqual({ kind: 'finished', lesson: 1 });
    expect(studio.markDone).toHaveBeenCalledWith(1);

    await act(() => result.current.stop());
    expect(result.current.state).toEqual({ kind: 'off' });
  });

  it('starts from the beat there is for a lesson with none of its own', async () => {
    const { result, redraw } = await renderLesson();
    await act(() => result.current.start(8));
    await redraw();
    expect(result.current.state).toMatchObject({ kind: 'step', place: { lesson: 8, step: 0 } });
  });
});
