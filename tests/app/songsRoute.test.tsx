import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react-native';

import SongsScreen from '@/app/songs';
import { PlayerProvider } from '@/audio/player/PlayerProvider';
import { SongPlayer } from '@/audio/player/songPlayer';

import { clearDocuments, Directory, documents, Paths } from '../support/memoryDocuments';

const mockPush = jest.fn();

jest.mock('expo-router', () => ({
  ...jest.requireActual<typeof import('expo-router')>('expo-router'),
  useRouter: () => ({ push: mockPush }),
  Stack: { Screen: () => null },
}));
jest.mock('expo-file-system', () => jest.requireActual('../support/memoryDocuments'));

const renderSongs = () =>
  render(
    <PlayerProvider>
      <SongsScreen />
    </PlayerProvider>,
  );

/** Plays a composed song and asks to make it with my sounds. */
const makeWithMySounds = async () => {
  jest.spyOn(SongPlayer.prototype, 'play').mockResolvedValue('playing');
  jest.spyOn(SongPlayer.prototype, 'stop').mockImplementation(() => {});
  await renderSongs();
  await fireEvent.press(screen.getByRole('radio', { name: 'Hip hop' }));
  await fireEvent.press(screen.getByLabelText('Play Glass Penthouse'));
  await act(async () => {});
  await fireEvent.press(screen.getByLabelText('Make Glass Penthouse with my sounds'));
  await act(async () => {});
};

/** Recordings kept on the phone, as the record screen leaves them. */
const keepRecordings = (...names: string[]) => {
  const folder = new Directory(Paths.document, 'recordings');
  folder.create();
  for (const name of names) documents.set(`${folder.path}/${name}.wav`, new Uint8Array(4));
};

afterEach(() => {
  clearDocuments();
  jest.clearAllMocks();
  jest.restoreAllMocks();
});

describe('the songs screen', () => {
  it('opens a song in the studio', async () => {
    await renderSongs();
    await fireEvent.press(screen.getByLabelText('Open Neon Rooftop'));
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/studio/[id]',
      params: { id: 'neon-rooftop' },
    });
  });

  it('makes a song with my latest sounds, when there are some', async () => {
    keepRecordings('low-1', 'low-2', 'tick-1');
    await makeWithMySounds();
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/beat',
      params: { low: 'low-2', tick: 'tick-1', style: 'trap', seed: '1' },
    });
  });

  it('records my sounds first, for the song, when there are none', async () => {
    await makeWithMySounds();
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/record',
      params: { style: 'trap', seed: '1' },
    });
  });

  it('records my sounds first when the ones kept cannot be read', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    jest.spyOn(Directory.prototype, 'list').mockImplementation(() => {
      throw new Error('The disk is gone');
    });
    keepRecordings('low-1');
    await makeWithMySounds();
    expect(warn).toHaveBeenCalledWith('Your sounds could not be read.', expect.any(Error));
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/record',
      params: { style: 'trap', seed: '1' },
    });
  });
});
