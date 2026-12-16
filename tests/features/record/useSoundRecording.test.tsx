import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import type { PropsWithChildren } from 'react';

import { PlayerProvider } from '@/audio/player/PlayerProvider';
import { SongPlayer } from '@/audio/player/songPlayer';
import { askForMicrophone, MicrophoneError, startTake } from '@/audio/recordings/microphone';
import type { TakeRecordings } from '@/domain/recording/guidedTakes';
import type { Take } from '@/domain/recording/shapeTake';
import { requireRecordingName, type RecordingName } from '@/domain/song/ids';
import { useSoundRecording } from '@/features/record/useSoundRecording';
import type { RecordingStore } from '@/storage/recordingFiles';

import { crack, silence, thump, tick } from '../../support/sounds';

jest.mock('@/audio/recordings/microphone', () => ({
  ...jest.requireActual<object>('@/audio/recordings/microphone'),
  askForMicrophone: jest.fn(() => Promise.resolve(true)),
  startTake: jest.fn(),
}));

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
  const onFinish = jest.fn<(recordings: TakeRecordings) => void>();
  const { store, kept } = memoryStore();
  const audition = jest.spyOn(SongPlayer.prototype, 'audition').mockResolvedValue();
  const view = await renderHook(() => useSoundRecording({ onFinish, store }), { wrapper });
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

describe('useSoundRecording', () => {
  it('starts with no sounds, and nothing to make beats of', async () => {
    const { result } = await renderRecording();
    expect(result.current.take).toEqual({ status: 'ready' });
    expect(result.current.slots).toEqual({});
    expect(result.current.canMakeBeats).toBe(false);
  });

  it('sorts each take into the role it sounds like, keeps it on the phone and plays it', async () => {
    const { result, kept, audition, recordTake } = await renderRecording();
    await recordTake(tick());
    expect(result.current.take).toEqual({ status: 'kept', role: 'tick' });
    expect(result.current.slots.tick?.recording).toBe('tick-1');
    expect(result.current.slots.tick?.waveform).toHaveLength(32);
    expect(kept.has(requireRecordingName('tick-1'))).toBe(true);
    expect(audition).toHaveBeenCalledWith(
      expect.objectContaining({ channel: expect.objectContaining({ recording: 'tick-1' }) }),
    );

    await recordTake(thump());
    await recordTake(crack());
    expect(result.current.slots).toMatchObject({
      low: { recording: 'low-1' },
      snap: { recording: 'snap-1' },
      tick: { recording: 'tick-1' },
    });

    await act(() => result.current.listen('low'));
    expect(audition).toHaveBeenLastCalledWith(
      expect.objectContaining({ channel: expect.objectContaining({ recording: 'low-1' }) }),
    );
  });

  it('puts a new take in place of the one in its role, and throws the old one away', async () => {
    const { result, kept, recordTake } = await renderRecording();
    await recordTake(thump());
    await recordTake(thump());
    expect(result.current.slots.low?.recording).toBe('low-2');
    expect([...kept.keys()]).toEqual(['low-2']);
  });

  it('moves a take to the next role, trading places with the one there', async () => {
    const { result, recordTake } = await renderRecording();
    await recordTake(thump());
    await recordTake(crack());
    await act(() => result.current.move('low'));
    expect(result.current.slots).toMatchObject({
      low: { recording: 'snap-1' },
      snap: { recording: 'low-1' },
    });
    await act(() => result.current.move('snap'));
    await act(() => result.current.move('tick'));
    expect(result.current.slots).toEqual({
      low: expect.objectContaining({ recording: 'low-1' }),
      tick: expect.objectContaining({ recording: 'snap-1' }),
    });
  });

  it('throws a take away', async () => {
    const { result, kept, recordTake } = await renderRecording();
    await recordTake(crack());
    await act(() => result.current.remove('snap'));
    await act(() => result.current.remove('snap'));
    expect(result.current.slots).toEqual({});
    expect(kept.size).toBe(0);
    expect(result.current.take).toEqual({ status: 'ready' });
  });

  it('hands on the recordings kept, leaving out the roles with none', async () => {
    const { result, onFinish, recordTake } = await renderRecording();
    await act(() => result.current.makeBeats());
    expect(onFinish).not.toHaveBeenCalled();

    await recordTake(thump());
    await recordTake(tick());
    expect(result.current.canMakeBeats).toBe(true);
    await act(() => result.current.makeBeats());
    expect(onFinish.mock.calls[0]?.[0]).toEqual({ low: 'low-1', tick: 'tick-1' });
  });

  it('says so when it heard nothing, and keeps nothing', async () => {
    const { result, kept, recordTake } = await renderRecording();
    await recordTake(silence());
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
    await recordTake(thump());
    expect(result.current.take).toEqual({ status: 'failed' });
  });

  it('keeps the take when it cannot play back', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const { result, audition, recordTake, settle } = await renderRecording();
    audition.mockRejectedValue(new Error('No audio'));
    await recordTake(thump());
    await settle();
    expect(result.current.take.status).toBe('kept');
    expect(warn).toHaveBeenCalledWith('The take could not play.', expect.any(Error));
  });

  it('says so when a take thrown away cannot be removed', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const { result, store, recordTake, settle } = await renderRecording();
    await recordTake(thump());
    jest.spyOn(store, 'remove').mockRejectedValueOnce(new Error('Locked'));
    await act(() => result.current.remove('low'));
    await settle();
    expect(warn).toHaveBeenCalledWith(
      'A take thrown away could not be removed.',
      expect.any(Error),
    );
  });

  it('stops a take by itself after a few seconds', async () => {
    const { result, settle } = await renderRecording();
    const stop = hear(thump());
    await act(() => result.current.record());
    await settle();
    expect(result.current.take).toEqual({ status: 'recording' });
    await act(() => jest.advanceTimersByTime(4000));
    await settle();
    expect(stop).toHaveBeenCalledTimes(1);
    expect(result.current.take.status).toBe('kept');
  });

  it('stops a take still running when the screen goes', async () => {
    const { result, unmount, settle } = await renderRecording();
    const stop = hear(thump());
    await act(() => result.current.record());
    await settle();
    await unmount();
    await settle();
    expect(stop).toHaveBeenCalledTimes(1);
  });
});
