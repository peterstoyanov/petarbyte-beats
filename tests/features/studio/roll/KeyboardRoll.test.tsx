import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import type { Song } from '@/domain/song/types';
import { KeyboardRoll } from '@/features/studio/roll/KeyboardRoll';
import type { PlayingStep } from '@/features/studio/useStudioPlayback';

import { songFrom } from '../../../domain/editing/songFrom';

const SONG = songFrom(
  'var song = new Song(key: "A minor");',
  'var lead = song.Instrument(Instruments.Pluck);',
  'lead.Play(0, 2, "C4");',
  'lead.Play(4, 1, "E4");',
);

const renderKeys = async ({
  song = SONG,
  playhead,
}: { song?: Song; playhead?: PlayingStep } = {}) => {
  const [channel] = song.channels;
  if (channel?.kind !== 'instrument') throw new Error('The song starts with an instrument.');
  const handlers = { onEdit: jest.fn(), onHear: jest.fn(), onPressKey: jest.fn() };
  await render(
    <KeyboardRoll
      song={song}
      channel={channel}
      pattern={song.patterns[0]}
      playhead={playhead}
      draw={{ shape: 'note', snapsToKey: false }}
      fixedLength={undefined}
      {...handlers}
    />,
  );
  return handlers;
};

describe('KeyboardRoll', () => {
  it("opens on the channel's notes, with only the notes of the key", async () => {
    await renderKeys();
    expect(screen.getByLabelText('C4, step 1')).toHaveAccessibilityValue({ text: 'note' });
    expect(screen.getByLabelText('C4, step 2')).toHaveAccessibilityValue({ text: 'held' });
    expect(screen.getByLabelText('E4, step 5')).toHaveAccessibilityValue({ text: 'note' });
    expect(screen.queryByLabelText('C#4, step 1')).not.toBeOnTheScreen();
  });

  it('shows all twelve notes once asked', async () => {
    await renderKeys();
    await fireEvent(screen.getByLabelText('All twelve notes'), 'valueChange', true);
    expect(screen.getByLabelText('C#4, step 1')).toBeOnTheScreen();
  });

  it('shows all twelve notes while the pattern has a note out of the key', async () => {
    const song = songFrom(
      'var song = new Song(key: "D minor");',
      'var guitar = song.Instrument(Instruments.NylonGuitar);',
      'guitar.Play(0, 2, "C#3 E3 G3 A3");',
    );
    await renderKeys({ song });
    expect(screen.getByLabelText('C#3, step 1')).toHaveAccessibilityValue({ text: 'note' });
    expect(screen.getByLabelText('All twelve notes')).toHaveProp('disabled', true);
    expect(screen.getByLabelText('All twelve notes')).toHaveProp('value', true);
  });

  it('draws a note on a tap of an empty step and lets it be heard', async () => {
    const { onEdit, onHear } = await renderKeys();
    await fireEvent.press(screen.getByLabelText('D4, step 3'));
    expect(onEdit).toHaveBeenCalledWith({
      remove: [],
      add: [{ step: 2, midi: 62, length: 2, velocity: 0.8 }],
    });
    expect(onHear).toHaveBeenCalledWith(62, 0.8);
  });

  it('removes a note tapped on any of its steps', async () => {
    const { onEdit } = await renderKeys();
    await fireEvent.press(screen.getByLabelText('C4, step 2'));
    expect(onEdit).toHaveBeenCalledWith({
      remove: [Object.values(SONG.patterns[0].notes)[0]?.[0]],
      add: [],
    });
  });

  it('ends the note above on a step held, by finger or screen reader', async () => {
    const { onEdit } = await renderKeys();
    await fireEvent(screen.getByLabelText('C4, step 4'), 'longPress');
    expect(onEdit).toHaveBeenLastCalledWith(
      expect.objectContaining({ add: [expect.objectContaining({ step: 0, length: 4 })] }),
    );
    await fireEvent(screen.getByLabelText('E4, step 8'), 'accessibilityAction', {
      nativeEvent: { actionName: 'longpress' },
    });
    expect(onEdit).toHaveBeenLastCalledWith(
      expect.objectContaining({ add: [expect.objectContaining({ step: 4, length: 4 })] }),
    );
  });

  it('plays a key, which records it while recording', async () => {
    const { onHear, onPressKey } = await renderKeys();
    await fireEvent(screen.getByRole('button', { name: 'Play A4' }), 'pressIn');
    expect(onHear).toHaveBeenCalledWith(69, 0.75);
    expect(onPressKey).toHaveBeenCalledWith(69);
  });

  it('moves the notes shown up and down', async () => {
    await renderKeys();
    await fireEvent.press(screen.getByRole('button', { name: 'Higher notes' }));
    expect(screen.queryByLabelText('C4, step 1')).not.toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Lower notes' }));
    expect(screen.getByLabelText('C4, step 1')).toBeOnTheScreen();
  });

  it('shows a longer pattern a bar at a time, following the bar playing', async () => {
    const song = songFrom(
      'var song = new Song(key: "A minor");',
      'var lead = song.Instrument(Instruments.Pluck);',
      'var main = song.Pattern(bars: 2);',
      'main.Play(lead, 20, 2, "C4");',
    );
    await renderKeys({ song, playhead: { patternName: song.patterns[0].name, step: 20 } });
    expect(screen.getByRole('radio', { name: 'Bar 2' })).toBeChecked();
    expect(screen.getByLabelText('C4, step 21')).toHaveAccessibilityValue({ text: 'note' });
  });
});
