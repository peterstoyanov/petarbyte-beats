import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { PlayerProvider } from '@/audio/player/PlayerProvider';
import { DraftProvider } from '@/features/draft/DraftProvider';

import { memoryDraftStore } from '../support/memoryDraftStore';
import * as scheduler from '@/domain/playback/scheduleSteps';
import { SongList } from '@/features/songs/SongList';
import { Studio } from '@/features/studio/Studio';

import { songFrom } from '../domain/editing/songFrom';

const SONG = songFrom(
  'var song = new Song();',
  'var kick = song.Drum(Drums.Kick808, "x...............");',
);

afterEach(() => {
  jest.restoreAllMocks();
});

describe('screens sharing the player', () => {
  it('report an error only on the screen whose song it stopped', async () => {
    jest.spyOn(scheduler, 'scheduleSteps').mockImplementation(() => {
      throw new RangeError('A broken tempo');
    });
    // The song list stays mounted under the studio, as in the app's stack.
    await render(
      <PlayerProvider>
        <DraftProvider store={memoryDraftStore().store}>
          <SongList onOpen={() => {}} onOpenDraft={() => {}} />
          <Studio initialSong={SONG} onOpenSong={jest.fn()} />
        </DraftProvider>
      </PlayerProvider>,
    );
    await fireEvent.press(screen.getByLabelText('Play'));

    expect(await screen.findAllByText(/stopped because of an error/)).toHaveLength(1);
    expect(screen.getByLabelText('Play')).toBeOnTheScreen();
  });
});
