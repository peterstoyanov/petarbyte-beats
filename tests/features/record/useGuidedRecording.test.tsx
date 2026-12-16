import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import type { PropsWithChildren } from 'react';

import { PlayerProvider } from '@/audio/player/PlayerProvider';
import { SongPlayer } from '@/audio/player/songPlayer';
import { askForMicrophone, MicrophoneError, startTake } from '@/audio/recordings/microphone';
import type { Take } from '@/domain/recording/shapeTake';
import type { RecordingName } from '@/domain/song/ids';
import { useGuidedRecording } from '@/features/record/useGuidedRecording';
import type { RecordingStore } from '@/storage/recordingFiles';

jest.mock('@/audio/recordings/microphone', () => ({
  ...jest.requireActual<object>('@/audio/recordings/microphone'),
  askForMicrophone: jest.fn(() => Promise.resolve(true)),
  startTake: jest.fn(),
}));

const SAMPLE_RATE = 44_100;
/** A knock: a loud burst, then silence. */
const KNOCK: Take = {
  samples: Float32Array.from({ length: SAMPLE_RATE / 2 }, (_, index) =>
    index < 2000 ? Math.sin(index / 3) * 0.8 : 0,
  ),
  sampleRate: SAMPLE_RATE,
};
const SILENCE: Take = { samples: new Float32Array(SAMPLE_RATE / 2), sampleRate: SAMPLE_RATE };

/** The phone's microphone, giving the sound the test says it heard. */
const hear = (take: Take) => {
  const stop = jest.fn(() => Promise.resolve(take));
  jest.mocked(startTake).mockResolvedValue({ stop });
  return stop;
};

/** Recordings kept in memory instead of files. */
const memoryStore = () => {
  const kept = new Map<RecordingName, Take>();
  const store: RecordingStore = {
    names: () => Promise.resolve(new Set(kept.keys())),
    save: (name, take) => {
      kept.set(name, take);
      return Promise.resolve();
    },
    uriOf: (name) => `memory:${name}`,
    remove: (name) => {
      kept.delete(name);
      return Promise.resolve();
    },
    removeAll: () => {
      kept.clear();
      return Promise.resolve();
    },
  };
  return { store, kept };
};

const wrapper = ({ children }: PropsWithChildren) => <PlayerProvider>{children}</PlayerProvider>;

const renderRecording = async () => {
  const onFinish = jest.fn<(code: string) => void>();
  const { store, kept } = memoryStore();
  const audition = jest.spyOn(SongPlayer.prototype, 'audition').mockResolvedValue();
  const view = await renderHook(() => useGuidedRecording({ onFinish, store }), { wrapper });
  const settle = () => act(async () => {});
  /** Records one take of what the microphone hears, as a tap on record and one on stop. */
  const recordTake = async (take: Take) => {
    hear(take);
    await act(() => view.result.current.record());
    await settle();
    await act(() => view.result.current.stop());
    await settle();
  };
  return { ...view, onFinish, store, kept, audition, settle, recordTake };
};

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
  jest.clearAllMocks();
});

describe('useGuidedRecording', () => {
  it('asks for a low sound first', async () => {
    const { result } = await renderRecording();
    expect(result.current.role).toBe('low');
    expect(result.current.roleIndex).toBe(0);
    expect(result.current.take).toEqual({ status: 'ready' });
  });

  it('keeps a take on the phone, draws it and plays it back', async () => {
    const { result, kept, audition, recordTake } = await renderRecording();
    await recordTake(KNOCK);
    const { take } = result.current;
    if (take.status !== 'kept') throw new Error(`The take is ${take.status}.`);
    expect(take.recording).toBe('low-1');
    expect(take.waveform).toHaveLength(32);
    expect(kept.has(take.recording)).toBe(true);
    expect(audition).toHaveBeenCalledWith(
      expect.objectContaining({ channel: expect.objectContaining({ recording: 'low-1' }) }),
    );

    await act(() => result.current.listen());
    expect(audition).toHaveBeenCalledTimes(2);
  });

  it('says so when it heard nothing, and keeps nothing', async () => {
    const { result, kept, recordTake } = await renderRecording();
    await recordTake(SILENCE);
    expect(result.current.take).toEqual({ status: 'too-quiet' });
    expect(kept.size).toBe(0);
  });

  it('says so when the microphone is not allowed', async () => {
    const { result, settle } = await renderRecording();
    jest.mocked(askForMicrophone).mockResolvedValueOnce(false);
    await act(() => result.current.record());
    await settle();
    expect(result.current.take).toEqual({ status: 'no-microphone' });
    expect(startTake).not.toHaveBeenCalled();
  });

  it('says so when the microphone fails', async () => {
    const { result, settle } = await renderRecording();
    jest.mocked(startTake).mockRejectedValueOnce(new MicrophoneError('No microphone'));
    await act(() => result.current.record());
    await settle();
    expect(result.current.take).toEqual({ status: 'failed' });
  });

  it('says so when the take cannot be saved', async () => {
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    const { result, store, recordTake } = await renderRecording();
    jest.spyOn(store, 'save').mockRejectedValueOnce(new Error('The phone is full'));
    await recordTake(KNOCK);
    expect(result.current.take).toEqual({ status: 'failed' });
  });

  it('keeps the take when it cannot play back', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const { result, audition, recordTake, settle } = await renderRecording();
    audition.mockRejectedValue(new Error('No audio'));
    await recordTake(KNOCK);
    await settle();
    expect(result.current.take.status).toBe('kept');
    expect(warn).toHaveBeenCalledWith('The take could not play.', expect.any(Error));
  });

  it('stops a take by itself after a few seconds', async () => {
    const { result, settle } = await renderRecording();
    const stop = hear(KNOCK);
    await act(() => result.current.record());
    await settle();
    expect(result.current.take).toEqual({ status: 'recording' });
    await act(() => jest.advanceTimersByTime(4000));
    await settle();
    expect(stop).toHaveBeenCalledTimes(1);
    expect(result.current.take.status).toBe('kept');
  });

  it('throws a take away to do it again, under a new name', async () => {
    const { result, kept, recordTake } = await renderRecording();
    await recordTake(KNOCK);
    await act(() => result.current.redo());
    expect(result.current.take).toEqual({ status: 'ready' });
    expect(kept.size).toBe(0);

    await recordTake(KNOCK);
    expect(result.current.take).toMatchObject({ status: 'kept', recording: 'low-2' });
  });

  it('makes a beat of the three sounds after the last', async () => {
    const { result, onFinish, recordTake } = await renderRecording();
    for (const role of ['low', 'snap', 'tick']) {
      expect(result.current.role).toBe(role);
      await recordTake(KNOCK);
      await act(() => result.current.next());
    }
    expect(onFinish).toHaveBeenCalledTimes(1);
    const code = onFinish.mock.calls[0]?.[0] ?? '';
    expect(code).toContain('low.Recording = "low-1";');
    expect(code).toContain('snap.Recording = "snap-1";');
    expect(code).toContain('tick.Recording = "tick-1";');
  });

  it('goes on only once a take is kept', async () => {
    const { result } = await renderRecording();
    await act(() => result.current.next());
    expect(result.current.role).toBe('low');
  });

  it('stops a take still running when the screen goes', async () => {
    const { result, unmount, settle } = await renderRecording();
    const stop = hear(KNOCK);
    await act(() => result.current.record());
    await settle();
    await unmount();
    await settle();
    expect(stop).toHaveBeenCalledTimes(1);
  });
});
