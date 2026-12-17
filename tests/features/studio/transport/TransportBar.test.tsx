import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { TransportBar } from '@/features/studio/transport/TransportBar';

const renderBar = async ({
  isPlaying = false,
  isTempoOpen = false,
  isRecording = false,
  canUndo = true,
}: {
  isPlaying?: boolean;
  isTempoOpen?: boolean;
  isRecording?: boolean;
  canUndo?: boolean;
} = {}) => {
  const handlers = {
    onTogglePlay: jest.fn(),
    onToggleTempo: jest.fn(),
    onUndo: jest.fn(),
    onRedo: jest.fn(),
    onToggleRecording: jest.fn(),
    onHelp: jest.fn(),
  };
  await render(
    <TransportBar
      isPlaying={isPlaying}
      bpm={120}
      isTempoOpen={isTempoOpen}
      canUndo={canUndo}
      canRedo={false}
      isRecording={isRecording}
      {...handlers}
    />,
  );
  return handlers;
};

describe('TransportBar', () => {
  it('plays, and offers to stop while playing', async () => {
    const { onTogglePlay } = await renderBar();
    await fireEvent.press(screen.getByLabelText('Play'));
    expect(onTogglePlay).toHaveBeenCalled();

    await renderBar({ isPlaying: true });
    expect(screen.getByLabelText('Stop')).toBeOnTheScreen();
  });

  it('shows the tempo, and opens and closes its settings', async () => {
    const { onToggleTempo } = await renderBar({ isTempoOpen: true });
    const tempo = screen.getByRole('button', { name: 'Tempo, 120 BPM' });
    expect(tempo).toBeExpanded();
    await fireEvent.press(tempo);
    expect(onToggleTempo).toHaveBeenCalledTimes(1);
  });

  it('undoes, and offers redo only when there is something to redo', async () => {
    const { onUndo, onRedo } = await renderBar();
    await fireEvent.press(screen.getByRole('button', { name: 'Undo' }));
    expect(onUndo).toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Redo' })).toBeDisabled();
    expect(onRedo).not.toHaveBeenCalled();
  });

  it('switches recording, showing whether it is on', async () => {
    const { onToggleRecording } = await renderBar({ isRecording: true });
    const record = screen.getByRole('switch', { name: 'Record' });
    expect(record).toBeChecked();
    await fireEvent.press(record);
    expect(onToggleRecording).toHaveBeenCalledTimes(1);
  });

  it('asks for help', async () => {
    const { onHelp } = await renderBar();
    await fireEvent.press(screen.getByRole('button', { name: 'Help' }));
    expect(onHelp).toHaveBeenCalledTimes(1);
  });
});
