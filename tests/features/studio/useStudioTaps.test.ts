import { describe, expect, it, jest } from '@jest/globals';
import { renderHook } from '@testing-library/react-native';

import type { DrumStep } from '@/domain/song/types';
import type { SongEditor } from '@/features/studio/useSongEditor';
import { useStudioTaps } from '@/features/studio/useStudioTaps';

import { songFrom } from '../../domain/editing/songFrom';

const [KICK, KEYS] = songFrom(
  'var song = new Song();',
  'var kick = song.Drum(Drums.Kick808);',
  'var keys = song.Instrument(Instruments.ElectricPiano);',
).channels;

const renderTaps = async (stepAfterTap: DrumStep = 1) => {
  const spies = {
    tapStep: jest.fn<SongEditor['tapStep']>(() => stepAfterTap),
    audition: jest.fn(),
    recordDrum: jest.fn(),
    recordKey: jest.fn(),
    openInRoll: jest.fn(),
    focus: jest.fn(),
  };
  const { tapStep, audition, recordDrum, recordKey, openInRoll, focus } = spies;
  const view = await renderHook(() =>
    useStudioTaps({ tapStep, audition, recording: { recordDrum, recordKey }, openInRoll, focus }),
  );
  return { ...view, ...spies };
};

describe('useStudioTaps', () => {
  it('plays a tapped drum step as it now is, and an instrument step silently', async () => {
    if (KICK === undefined || KEYS === undefined) throw new Error('The song has two channels.');
    const tap = { channelId: KICK.id, step: 0, isLoud: false };
    const { result, tapStep, audition } = await renderTaps(2);

    result.current.onTapStep(tap, KICK);
    expect(tapStep).toHaveBeenCalledWith(tap);
    expect(audition).toHaveBeenCalledWith(KICK, 2);

    result.current.onTapStep(tap, KEYS);
    expect(audition).toHaveBeenCalledTimes(1);
  });

  it("plays and records a drum's name, and opens an instrument's notes", async () => {
    if (KICK === undefined || KEYS === undefined) throw new Error('The song has two channels.');
    const { result, audition, recordDrum, openInRoll } = await renderTaps();

    result.current.onTapName(KICK);
    expect(audition).toHaveBeenCalledWith(KICK, 1);
    expect(recordDrum).toHaveBeenCalledWith(KICK.id);
    expect(openInRoll).not.toHaveBeenCalled();

    result.current.onTapName(KEYS);
    expect(openInRoll).toHaveBeenCalledWith(KEYS);
    expect(recordDrum).toHaveBeenCalledTimes(1);
  });

  it('shows the code of the channel a step or a name was tapped on', async () => {
    if (KICK === undefined || KEYS === undefined) throw new Error('The song has two channels.');
    const { result, focus } = await renderTaps();
    result.current.onTapStep({ channelId: KICK.id, step: 0, isLoud: false }, KICK);
    result.current.onTapName(KEYS);
    expect(focus.mock.calls).toEqual([[KICK.id], [KEYS.id]]);
  });

  it('records a key pressed on the roll as a note of its channel', async () => {
    if (KEYS?.kind !== 'instrument') throw new Error('The second channel is an instrument.');
    const { result, recordKey } = await renderTaps();
    result.current.onPressKey(KEYS, 60);
    expect(recordKey).toHaveBeenCalledWith(KEYS.id, 60);
  });
});
