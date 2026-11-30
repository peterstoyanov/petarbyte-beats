import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Dimensions } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { createGestureController } from 'react-native-gesture-handler/jest-utils';

import { PlayerProvider } from '@/audio/player/PlayerProvider';
import { SongPlayer } from '@/audio/player/songPlayer';
import { stepWidth } from '@/features/studio/rack/rackLayout';
import { ROLL_ROW_HEIGHT } from '@/features/studio/roll/rollLayout';
import { Studio } from '@/features/studio/Studio';

import { songFrom } from '../../domain/editing/songFrom';

const SONG = songFrom(
  'var song = new Song(bpm: 120);',
  'var kick = song.Drum(Drums.Kick808, "x...............");',
  'var lead = song.Instrument(Instruments.Pluck);',
  'lead.Play(0, 2, "C4");',
);

const renderStudio = async () => {
  const player = {
    play: jest.spyOn(SongPlayer.prototype, 'play').mockResolvedValue('playing'),
    update: jest.spyOn(SongPlayer.prototype, 'update').mockImplementation(() => {}),
    audition: jest.spyOn(SongPlayer.prototype, 'audition').mockResolvedValue(),
    auditionNote: jest.spyOn(SongPlayer.prototype, 'auditionNote').mockResolvedValue(),
  };
  await render(
    <GestureHandlerRootView>
      <PlayerProvider>
        <Studio initialSong={SONG} />
      </PlayerProvider>
    </GestureHandlerRootView>,
  );
  return player;
};

const settle = () => act(async () => {});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('Studio', () => {
  it('sets a hit where a step is tapped, and lets it be heard', async () => {
    const player = await renderStudio();
    await fireEvent.press(screen.getByLabelText('kick, step 5'));
    await settle();

    expect(screen.getByLabelText('kick, step 5')).toHaveAccessibilityValue({ text: 'hit' });
    expect(player.audition).toHaveBeenCalledWith(
      expect.objectContaining({ channel: SONG.channels[0], velocity: 0.75 }),
    );
  });

  it('clears a hit without a sound', async () => {
    const player = await renderStudio();
    await fireEvent.press(screen.getByLabelText('kick, step 1'));
    await settle();

    expect(screen.getByLabelText('kick, step 1')).toHaveAccessibilityValue({ text: 'rest' });
    expect(player.audition).not.toHaveBeenCalled();
  });

  it('plays the edited song, and passes later edits on', async () => {
    const player = await renderStudio();
    await fireEvent.press(screen.getByLabelText('Play'));
    await settle();
    expect(player.play).toHaveBeenCalledWith(expect.objectContaining({ mode: 'pattern' }));

    await fireEvent.press(screen.getByLabelText('Faster'));
    expect(player.update).toHaveBeenLastCalledWith(
      expect.objectContaining({ song: expect.objectContaining({ bpm: 121 }) }),
    );
    expect(screen.getByLabelText('Stop')).toBeOnTheScreen();
  });

  it('mutes a channel from its light', async () => {
    await renderStudio();
    await fireEvent.press(screen.getByLabelText('Mute kick'));
    expect(screen.getByLabelText('Mute kick')).toBeChecked();
  });

  it("opens an instrument's notes in the piano roll from its name, and draws into the song", async () => {
    const player = await renderStudio();
    await fireEvent.press(screen.getByLabelText('lead, Pluck'));
    expect(screen.getByRole('tab', { name: 'Piano roll' })).toBeSelected();

    // The pluck's top row is C7 (96); tap E4 (64) on step 5.
    const step = stepWidth(Dimensions.get('window').width, 16);
    const point = { x: 4 * step + step / 2, y: (96 - 64) * ROLL_ROW_HEIGHT + 4 };
    const tap = createGestureController('roll-tap');
    await act(() => {
      tap.begin(point);
      tap.activate(point);
      tap.end(point);
    });
    await settle();
    expect(player.auditionNote).toHaveBeenCalledWith(expect.objectContaining({ midi: 64 }));

    await fireEvent.press(screen.getByRole('tab', { name: 'Channel rack' }));
    expect(screen.getByLabelText('lead, 2 notes in this pattern')).toBeOnTheScreen();
  });
});
