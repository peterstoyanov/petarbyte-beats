import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Dimensions, StyleSheet } from 'react-native';

import { requireChannelId, requirePatternName } from '@/domain/song/ids';
import type { Song } from '@/domain/song/types';
import { ChannelRack } from '@/features/studio/rack/ChannelRack';
import { beatGrid } from '@/features/studio/rack/rackLayout';
import type { PlayingStep } from '@/features/studio/useStudioPlayback';

import { songFrom } from '../../../domain/editing/songFrom';

const SONG = songFrom(
  'var song = new Song();',
  'var kick = song.Drum(Drums.Kick808, "x...............");',
  'var lead = song.Instrument(Instruments.Pluck);',
  'lead.Play(0, 2, "C4");',
  'lead.Play(4, 1, "E4");',
);

const renderRack = async ({
  song = SONG,
  playhead,
}: { song?: Song; playhead?: PlayingStep } = {}) => {
  const handlers = {
    onTapStep: jest.fn(),
    onToggleMute: jest.fn(),
    onToggleSolo: jest.fn(),
    onTapName: jest.fn(),
    onOpenSettings: jest.fn(),
    onAddChannel: jest.fn(),
  };
  await render(
    <ChannelRack
      channels={song.channels}
      pattern={song.patterns[0]}
      playhead={playhead}
      {...handlers}
    />,
  );
  return handlers;
};

describe('ChannelRack', () => {
  it('says what holding a step, a name or a light does, since a phone has no hover titles', async () => {
    await renderRack();
    expect(screen.getByText(/hold it for a loud one/)).toBeOnTheScreen();
    expect(screen.getByText(/hold a name for its settings/)).toBeOnTheScreen();
    expect(screen.getByText(/Hold a mute light to solo/)).toBeOnTheScreen();
  });

  it('names each channel and the sound it plays', async () => {
    await renderRack();
    expect(screen.getByLabelText('kick, 808 Kick')).toBeOnTheScreen();
    expect(screen.getByLabelText('lead, Pluck')).toBeOnTheScreen();
  });

  it('reads out each drum step and what is on it', async () => {
    await renderRack();
    expect(screen.getByLabelText('kick, step 1')).toHaveAccessibilityValue({ text: 'hit' });
    expect(screen.getByLabelText('kick, step 2')).toHaveAccessibilityValue({ text: 'rest' });
  });

  it('sets a hit on a tap and a loud hit on a long press', async () => {
    const { onTapStep } = await renderRack();
    await fireEvent.press(screen.getByLabelText('kick, step 3'));
    await fireEvent(screen.getByLabelText('kick, step 4'), 'longPress');

    const kick = requireChannelId('kick');
    const [kickChannel] = SONG.channels;
    expect(onTapStep.mock.calls).toEqual([
      [{ channelId: kick, step: 2, isLoud: false }, kickChannel],
      [{ channelId: kick, step: 3, isLoud: true }, kickChannel],
    ]);
  });

  it('offers the loud hit to screen reader users as an action', async () => {
    const { onTapStep } = await renderRack();
    await fireEvent(screen.getByLabelText('kick, step 5'), 'accessibilityAction', {
      nativeEvent: { actionName: 'longpress' },
    });
    expect(onTapStep).toHaveBeenCalledWith(
      expect.objectContaining({ step: 4, isLoud: true }),
      SONG.channels[0],
    );
  });

  it('mutes on a tap of the light and solos on a long press', async () => {
    const { onToggleMute, onToggleSolo } = await renderRack();
    await fireEvent.press(screen.getByLabelText('Mute kick'));
    await fireEvent(screen.getByLabelText('Mute kick'), 'longPress');
    expect(onToggleMute).toHaveBeenCalledWith('kick');
    expect(onToggleSolo).toHaveBeenCalledWith('kick');
  });

  it('shows a muted and a soloed channel as such', async () => {
    const [kick, lead] = SONG.channels;
    if (kick === undefined || lead === undefined) throw new Error('The song has two channels.');
    const song = {
      ...SONG,
      channels: [
        { ...kick, mixer: { ...kick.mixer, isMuted: true } },
        { ...lead, mixer: { ...lead.mixer, isSoloed: true } },
      ],
    };
    await renderRack({ song });
    expect(screen.getByLabelText('Mute kick')).toBeChecked();
    expect(screen.getByLabelText('Mute lead')).toHaveAccessibilityValue({ text: 'soloed' });
  });

  it('passes a tapped name on', async () => {
    const { onTapName } = await renderRack();
    await fireEvent.press(screen.getByLabelText('kick, 808 Kick'));
    expect(onTapName).toHaveBeenCalledWith(SONG.channels[0]);
  });

  it("opens a channel's settings on a long press of its name, or a screen reader's action", async () => {
    const { onOpenSettings, onTapName } = await renderRack();
    const name = screen.getByLabelText('kick, 808 Kick');
    await fireEvent(name, 'longPress');
    expect(onOpenSettings).toHaveBeenCalledWith('kick');
    await fireEvent(name, 'accessibilityAction', { nativeEvent: { actionName: 'longpress' } });
    expect(onOpenSettings).toHaveBeenCalledTimes(2);
    await fireEvent(name, 'accessibilityAction', { nativeEvent: { actionName: 'activate' } });
    expect(onTapName).toHaveBeenCalledTimes(1);
  });

  it('asks for a new channel from its button', async () => {
    const { onAddChannel } = await renderRack();
    await fireEvent.press(screen.getByRole('button', { name: 'Add channel' }));
    expect(onAddChannel).toHaveBeenCalled();
  });

  it('sums up an instrument row, whose notes are drawn in the piano roll', async () => {
    await renderRack();
    expect(screen.getByLabelText('lead, 2 notes in this pattern')).toBeOnTheScreen();
  });

  it('lights up the step playing on every channel, in the pattern on screen only', async () => {
    const name = SONG.patterns[0].name;
    const { perRow, stepWidth } = beatGrid(Dimensions.get('window').width);
    await renderRack({ playhead: { patternName: name, step: 4 } });
    const marks = screen.getAllByTestId('playhead');
    expect(marks).toHaveLength(SONG.channels.length);
    expect(marks[0]).toHaveStyle({ left: 4 * stepWidth, top: 0, width: stepWidth });

    // The second half of the bar starts a row of its own where a row holds half a bar.
    await renderRack({ playhead: { patternName: name, step: 8 } });
    expect(screen.getAllByTestId('playhead')[0]).toHaveStyle(
      perRow === 8 ? { left: 0, top: 46 } : { left: 8 * stepWidth, top: 0 },
    );

    await renderRack({ playhead: { patternName: requirePatternName('other'), step: 4 } });
    expect(screen.queryByTestId('playhead')).not.toBeOnTheScreen();
  });

  it('shows a longer pattern a bar at a time, the bar picked', async () => {
    const song = songFrom(
      'var song = new Song();',
      'var kick = song.Drum(Drums.Kick808);',
      'var main = song.Pattern(bars: 2);',
      'main.Hits(kick, "x...............x.x.............");',
    );
    await renderRack({ song });
    expect(screen.getByLabelText('kick, step 1')).toBeOnTheScreen();
    expect(screen.queryByLabelText('kick, step 17')).not.toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('radio', { name: 'Bar 2' }));
    expect(screen.queryByLabelText('kick, step 1')).not.toBeOnTheScreen();
    expect(screen.getByLabelText('kick, step 19')).toHaveAccessibilityValue({ text: 'hit' });

    // Another pattern opens on its first bar.
    const other = { ...song.patterns[0], name: requirePatternName('other') };
    await screen.rerender(
      <ChannelRack
        channels={song.channels}
        pattern={other}
        playhead={undefined}
        onTapStep={jest.fn()}
        onToggleMute={jest.fn()}
        onToggleSolo={jest.fn()}
        onTapName={jest.fn()}
        onOpenSettings={jest.fn()}
        onAddChannel={jest.fn()}
      />,
    );
    expect(screen.getByRole('radio', { name: 'Bar 1' })).toBeChecked();
  });

  it('follows the bar playing, and lights the step within it', async () => {
    const song = songFrom(
      'var song = new Song();',
      'var kick = song.Drum(Drums.Kick808);',
      'var main = song.Pattern(bars: 2);',
    );
    const patternName = song.patterns[0].name;
    const { stepWidth } = beatGrid(Dimensions.get('window').width);
    await renderRack({ song, playhead: { patternName, step: 20 } });
    expect(screen.getByRole('radio', { name: 'Bar 2' })).toBeChecked();
    expect(screen.getByTestId('playhead')).toHaveStyle({ left: 4 * stepWidth, top: 0 });
  });

  it('shows no bar picker for a one-bar pattern', async () => {
    await renderRack();
    expect(screen.queryByRole('radio', { name: 'Bar 1' })).not.toBeOnTheScreen();
  });

  it('marks the channel whose code shows under the beat', async () => {
    await render(
      <ChannelRack
        channels={SONG.channels}
        pattern={SONG.patterns[0]}
        playhead={undefined}
        focusedId={requireChannelId('lead')}
        onTapStep={jest.fn()}
        onToggleMute={jest.fn()}
        onToggleSolo={jest.fn()}
        onTapName={jest.fn()}
        onOpenSettings={jest.fn()}
        onAddChannel={jest.fn()}
      />,
    );
    const borderOf = (label: string): unknown =>
      StyleSheet.flatten(screen.getByLabelText(label).props.style).borderColor;
    expect(borderOf('lead, Pluck')).not.toEqual(borderOf('kick, 808 Kick'));
  });
});
