import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { renderHook } from '@testing-library/react-native';

import type { MidiNote } from '@/domain/music/notes';
import type { InstrumentChannel } from '@/domain/song/types';
import { useHearChords } from '@/features/studio/coach/useHearChords';

const renderHearing = async () => {
  const playNote =
    jest.fn<(channel: InstrumentChannel, midi: MidiNote, velocity: number) => void>();
  const view = await renderHook(() => useHearChords(playNote));
  const played = () => playNote.mock.calls.map(([, midi]) => midi);
  return { ...view, playNote, played };
};

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('useHearChords', () => {
  it('plays each chord after the last, its notes together, on a piano', async () => {
    const { result, playNote, played } = await renderHearing();
    result.current([[60, 64], [62]], 0.5);
    jest.advanceTimersByTime(0);
    expect(played()).toEqual([60, 64]);
    expect(playNote.mock.calls[0]?.[0].sound).toBe('piano');
    jest.advanceTimersByTime(500);
    expect(played()).toEqual([60, 64, 62]);
  });

  it('stops the example still playing for a new one, and when the studio goes', async () => {
    const { result, played, unmount } = await renderHearing();
    result.current([[60], [61]], 1);
    result.current([[70], [71]], 1);
    jest.advanceTimersByTime(0);
    await unmount();
    jest.advanceTimersByTime(5000);
    expect(played()).toEqual([70]);
  });
});
