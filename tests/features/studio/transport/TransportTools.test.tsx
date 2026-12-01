import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { TransportTools } from '@/features/studio/transport/TransportTools';

const renderTools = async (state = { isMetronomeOn: false, isRecording: false }) => {
  const handlers = {
    onToggleMetronome: jest.fn(),
    onToggleRecording: jest.fn(),
    onStep: jest.fn(),
    onTempoChange: jest.fn(),
  };
  await render(<TransportTools {...state} {...handlers} />);
  return handlers;
};

describe('TransportTools', () => {
  it('steps back and forward', async () => {
    const { onStep } = await renderTools();
    await fireEvent.press(screen.getByRole('button', { name: 'One step back' }));
    await fireEvent.press(screen.getByRole('button', { name: 'One step forward' }));
    expect(onStep.mock.calls).toEqual([[-1], [1]]);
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

  it('sets the tempo from three taps along with the beat', async () => {
    const { onTempoChange } = await renderTools();
    const now = jest.spyOn(performance, 'now');
    const tap = screen.getByRole('button', { name: 'Tap the beat to set the tempo' });
    for (const time of [1000, 1500, 2000]) {
      now.mockReturnValue(time);
      await fireEvent.press(tap);
    }
    expect(onTempoChange).toHaveBeenCalledTimes(1);
    expect(onTempoChange).toHaveBeenCalledWith(120);
    now.mockRestore();
  });
});
