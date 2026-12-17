import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { RollToolbar } from '@/features/studio/roll/RollToolbar';

/** Draws the toolbar, its tools opened as a person would open them. */
const renderToolbar = async (hasNotes = true) => {
  const handlers = {
    onShape: jest.fn(),
    onLength: jest.fn(),
    onSnap: jest.fn(),
    onTranspose: jest.fn(),
    onClear: jest.fn(),
    onLayoutChange: jest.fn(),
  };
  await render(
    <RollToolbar
      shape="note"
      length={undefined}
      snapsToKey={false}
      hasNotes={hasNotes}
      layout="keys"
      {...handlers}
    />,
  );
  await fireEvent.press(screen.getByRole('button', { name: /^Tools/ }));
  return handlers;
};

describe('RollToolbar', () => {
  it('folds into one line that says what a tap draws, and opens and closes', async () => {
    await render(
      <RollToolbar
        shape="scale"
        length={4}
        snapsToKey
        hasNotes
        onShape={() => {}}
        onLength={() => {}}
        onSnap={() => {}}
        onTranspose={() => {}}
        onClear={() => {}}
        layout="roll"
        onLayoutChange={() => {}}
      />,
    );
    const fold = screen.getByRole('button', { name: 'Tools: Chord in key · 1/4 · Snap to scale' });
    expect(fold).toBeCollapsed();
    expect(screen.queryByRole('radio', { name: 'Chord in key' })).not.toBeOnTheScreen();

    await fireEvent.press(fold);
    expect(fold).toBeExpanded();
    expect(screen.getByRole('radio', { name: 'Chord in key' })).toBeChecked();
    await fireEvent.press(fold);
    expect(screen.queryByRole('radio', { name: 'Chord in key' })).not.toBeOnTheScreen();
  });

  it('says the last length is drawn when no length is fixed', async () => {
    await renderToolbar();
    expect(
      screen.getByRole('button', { name: 'Tools: Single note · Last length' }),
    ).toBeOnTheScreen();
  });

  it('picks what a tap draws and how long, as the web menus do', async () => {
    const { onShape, onLength } = await renderToolbar();
    expect(screen.getByRole('radio', { name: 'Single note' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Last used' })).toBeChecked();

    await fireEvent.press(screen.getByRole('radio', { name: 'Chord in key' }));
    await fireEvent.press(screen.getByRole('radio', { name: '1/4' }));
    expect(onShape).toHaveBeenCalledWith('scale');
    expect(onLength).toHaveBeenCalledWith(4);
  });

  it('turns snapping to the key on', async () => {
    const { onSnap } = await renderToolbar();
    await fireEvent(screen.getByLabelText('Snap to scale'), 'valueChange', true);
    expect(onSnap).toHaveBeenCalledWith(true);
  });

  it('transposes by an octave or a semitone, and clears', async () => {
    const { onTranspose, onClear } = await renderToolbar();
    await fireEvent.press(screen.getByLabelText('An octave down'));
    await fireEvent.press(screen.getByLabelText('A semitone up'));
    await fireEvent.press(screen.getByLabelText('Clear'));
    expect(onTranspose.mock.calls).toEqual([[-12], [1]]);
    expect(onClear).toHaveBeenCalled();
  });

  it('has nothing to transpose or clear without notes', async () => {
    await renderToolbar(false);
    expect(screen.getByLabelText('An octave up')).toBeDisabled();
    expect(screen.getByLabelText('Clear')).toBeDisabled();
  });

  it('switches between the keys and the roll', async () => {
    const { onLayoutChange } = await renderToolbar();
    expect(screen.getByRole('radio', { name: 'Keys' })).toBeChecked();
    await fireEvent.press(screen.getByRole('radio', { name: 'Roll' }));
    expect(onLayoutChange).toHaveBeenCalledWith('roll');
  });
});
