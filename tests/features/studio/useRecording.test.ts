import { describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';

import type { PatternStep } from '@/domain/playback/stepping';
import { requireChannelId, requirePatternName } from '@/domain/song/ids';
import { useRecording } from '@/features/studio/useRecording';

const KICK = requireChannelId('kick');
const AT = { patternName: requirePatternName('main'), step: 5 };

const renderRecording = (recordingStep: () => PatternStep | undefined = () => AT) => {
  const spies = { recordHit: jest.fn(), recordNote: jest.fn(), tell: jest.fn() };
  return renderHook(() => useRecording({ recordingStep, ...spies })).then((view) => ({
    ...view,
    ...spies,
  }));
};

describe('useRecording', () => {
  it('records nothing until it is switched on', async () => {
    const { result, recordHit } = await renderRecording();
    result.current.recordDrum(KICK);
    expect(recordHit).not.toHaveBeenCalled();
  });

  it('records hits and notes on the step sounding once on, and says how to record', async () => {
    const { result, recordHit, recordNote, tell } = await renderRecording();
    await act(() => result.current.toggleRecording());
    expect(result.current.isRecording).toBe(true);
    expect(tell.mock.lastCall?.[0]).toMatch(/^Recording: /);

    result.current.recordDrum(KICK);
    result.current.recordKey(requireChannelId('lead'), 64);
    expect(recordHit).toHaveBeenCalledWith({ ...AT, channelId: KICK }, 1);
    expect(recordNote).toHaveBeenCalledWith({ ...AT, channelId: 'lead', midi: 64 }, 1);
    // Switching recording on again starts a take of its own.
    await act(() => result.current.toggleRecording());
    await act(() => result.current.toggleRecording());
    result.current.recordDrum(KICK);
    expect(recordHit).toHaveBeenLastCalledWith({ ...AT, channelId: KICK }, 2);

    await act(() => result.current.toggleRecording());
    expect(tell).toHaveBeenLastCalledWith('Recording off.');
    expect(result.current.isRecording).toBe(false);
  });

  it('records nothing while the song is stopped', async () => {
    const { result, recordHit } = await renderRecording(() => undefined);
    await act(() => result.current.toggleRecording());
    result.current.recordDrum(KICK);
    expect(recordHit).not.toHaveBeenCalled();
  });
});
