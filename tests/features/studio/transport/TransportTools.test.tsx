import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { TransportTools } from '@/features/studio/transport/TransportTools';

const renderTools = async (state = { isMetronomeOn: false, isRecording: false }) => {
  const handlers = {
    onToggleMetronome: jest.fn(),
    onToggleRecording: jest.fn(),
    onStep: jest.fn(),
    onTempoChange: jest.fn(),
    onOpenCoach: jest.fn(),
  };
  await render(<TransportTools {...state} {...handlers} coachHint="Ask about the beat" />);
  return handlers;
};

describe('TransportTools', () => {
  it('steps back and forward', async () => {
    const { onStep } = await renderTools();
    await fireEvent.press(screen.getByRole('button', { name: 'One step back' }));
    await fireEvent.press(screen.getByRole('button', { name: 'One step forward' }));
    expect(onStep.mock.calls).toEqual([[-1], [1]]);
  });

  it('opens the coach', async () => {
    const { onOpenCoach } = await renderTools();
    await fireEvent.press(screen.getByRole('button', { name: 'Coach' }));
    expect(onOpenCoach).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Coach' })).toHaveProp(
      'accessibilityHint',
      'Ask about the beat.',
    );
  });

  it('switches the metronome and recording, showing whether each is on', async () => {
    const { onToggleMetronome, onToggleRecording } = await renderTools({
      isMetronomeOn: true,
      isRecording: false,
    });
    const metronome = screen.getByRole('switch', { name: 'Metronome' });
    expect(metronome).toBeChecked();
    expect(screen.getByRole('switch', { name: 'Record' })).not.toBeChecked();
    await fireEvent.press(metronome);
    await fireEvent.press(screen.getByRole('switch', { name: 'Record' }));
    expect(onToggleMetronome).toHaveBeenCalledTimes(1);
    expect(onToggleRecording).toHaveBeenCalledTimes(1);
  });

  it('sets the tempo from three taps, timed when the finger lands, one round as one gesture', async () => {
    const { onTempoChange } = await renderTools();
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
