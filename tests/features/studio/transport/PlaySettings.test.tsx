import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import type { PlayMode } from '@/domain/playback/scheduleSteps';
import { PlaySettings } from '@/features/studio/transport/PlaySettings';

const renderSettings = async ({
  mode = 'pattern',
  bpm = 120,
  swing = 20,
  isMetronomeOn = false,
}: {
  mode?: PlayMode;
  bpm?: number;
  swing?: number;
  isMetronomeOn?: boolean;
} = {}) => {
  const handlers = {
    onModeChange: jest.fn(),
    onTempoChange: jest.fn(),
    onSwingChange: jest.fn(),
    onToggleMetronome: jest.fn(),
    onStep: jest.fn(),
  };
  await render(
    <PlaySettings
      mode={mode}
      bpm={bpm}
      swing={swing}
      isMetronomeOn={isMetronomeOn}
      {...handlers}
    />,
  );
  return handlers;
};

describe('PlaySettings', () => {
  it('switches between looping the pattern and playing the song', async () => {
    const { onModeChange } = await renderSettings({ mode: 'song' });
    expect(screen.getByRole('radio', { name: 'Play the song' })).toBeChecked();
    await fireEvent.press(screen.getByRole('radio', { name: 'Loop the pattern' }));
    expect(onModeChange).toHaveBeenCalledWith('pattern');
  });

  it('nudges the tempo a beat per minute at a time', async () => {
    const { onTempoChange } = await renderSettings();
    await fireEvent.press(screen.getByLabelText('Faster'));
    await fireEvent.press(screen.getByLabelText('Slower'));
    expect(onTempoChange.mock.calls).toEqual([[121], [119]]);
  });

  it('takes a typed tempo once the field is left, and ignores an empty one', async () => {
    const { onTempoChange } = await renderSettings();
    const field = screen.getByLabelText('Tempo in beats per minute');
    await fireEvent.changeText(field, '96');
    expect(onTempoChange).not.toHaveBeenCalled();
    await fireEvent(field, 'endEditing');
    expect(onTempoChange).toHaveBeenLastCalledWith(96);

    await fireEvent.changeText(field, '');
    await fireEvent(field, 'endEditing');
    expect(onTempoChange).toHaveBeenLastCalledWith(Number.NaN);
    expect(field).toHaveDisplayValue('120');
  });

  it('stops nudging at the limits', async () => {
    await renderSettings({ bpm: 240, swing: 0 });
    expect(screen.getByLabelText('Faster')).toBeDisabled();
    expect(screen.getByLabelText('Less swing')).toBeDisabled();
  });

  it('moves the swing in steps of 5%, by button or screen reader', async () => {
    const { onSwingChange } = await renderSettings();
    await fireEvent.press(screen.getByLabelText('More swing'));
    await fireEvent(screen.getByLabelText('Swing'), 'accessibilityAction', {
      nativeEvent: { actionName: 'decrement' },
    });
    expect(onSwingChange.mock.calls).toEqual([[25], [15]]);
    expect(screen.getByLabelText('Swing')).toHaveAccessibilityValue({ text: '20%' });
  });

  it('steps back and forward', async () => {
    const { onStep } = await renderSettings();
    await fireEvent.press(screen.getByRole('button', { name: 'One step back' }));
    await fireEvent.press(screen.getByRole('button', { name: 'One step forward' }));
    expect(onStep.mock.calls).toEqual([[-1], [1]]);
  });

  it('switches the metronome, showing whether it is on', async () => {
    const { onToggleMetronome } = await renderSettings({ isMetronomeOn: true });
    const metronome = screen.getByRole('switch', { name: 'Metronome' });
    expect(metronome).toBeChecked();
    await fireEvent.press(metronome);
    expect(onToggleMetronome).toHaveBeenCalledTimes(1);
  });

  it('sets the tempo from three taps, timed when the finger lands, one round as one gesture', async () => {
    const { onTempoChange } = await renderSettings();
    const tap = screen.getByRole('button', { name: 'Tap tempo' });
    for (const timestamp of [1000, 1500, 2000, 2500]) {
      await fireEvent(tap, 'pressIn', { nativeEvent: { timestamp } });
    }
    expect(onTempoChange.mock.calls).toEqual([
      [120, 1],
      [120, 1],
    ]);
    // A tap after a long pause starts a new round.
    for (const timestamp of [9000, 9400, 9800]) {
      await fireEvent(tap, 'pressIn', { nativeEvent: { timestamp } });
    }
    expect(onTempoChange).toHaveBeenLastCalledWith(150, 2);
  });
});
