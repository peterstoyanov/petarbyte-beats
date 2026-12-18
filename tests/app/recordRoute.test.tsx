import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Linking } from 'react-native';

import RecordRoute from '@/app/record';
import { PlayerProvider } from '@/audio/player/PlayerProvider';
import { SongPlayer } from '@/audio/player/songPlayer';
import { askForMicrophone, startTake } from '@/audio/recordings/microphone';
import type { Take } from '@/domain/recording/shapeTake';

import { clearDocuments } from '../support/memoryDocuments';
import { crack, thump } from '../support/sounds';

const mockReplace = jest.fn();
const mockParams = jest.fn<() => Record<string, string>>(() => ({}));

jest.mock('expo-router', () => ({
  ...jest.requireActual<typeof import('expo-router')>('expo-router'),
  useRouter: () => ({ replace: mockReplace }),
  useLocalSearchParams: () => mockParams(),
  Stack: { Screen: () => null },
}));
jest.mock('expo-file-system', () => jest.requireActual('../support/memoryDocuments'));
jest.mock('@/audio/recordings/microphone', () => ({
  ...jest.requireActual<object>('@/audio/recordings/microphone'),
  askForMicrophone: jest.fn(() => Promise.resolve(true)),
  startTake: jest.fn(),
}));

const openRecord = async () => {
  const audition = jest.spyOn(SongPlayer.prototype, 'audition').mockResolvedValue();
  await render(
    <PlayerProvider>
      <RecordRoute />
    </PlayerProvider>,
  );
  await settle();
  return audition;
};

const settle = () => act(async () => {});
const press = async (name: RegExp | string) => {
  await fireEvent.press(screen.getByRole('button', { name }));
  await settle();
};

/** Records a take of the sound, as a tap on record and one on stop. */
const recordTake = async (take: Take) => {
  jest.mocked(startTake).mockResolvedValue({ stop: () => Promise.resolve(take) });
  await press('Record');
  await press('Stop recording');
};

afterEach(() => {
  mockParams.mockReturnValue({});
  clearDocuments();
  jest.clearAllMocks();
  jest.restoreAllMocks();
});

describe('the record screen', () => {
  it('puts each sound where it fits', async () => {
    await openRecord();
    expect(screen.getByRole('header')).toHaveTextContent('Make any sound');
    expect(screen.getByRole('button', { name: 'Make beats' })).toBeDisabled();

    await recordTake(thump());
    expect(screen.getByText('That sounded like a low thump.')).toBeOnTheScreen();
    expect(screen.getByLabelText('The waveform of the take')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Make beats' })).toBeEnabled();
  });

  it('plays, moves and deletes a sound', async () => {
    const audition = await openRecord();
    await recordTake(crack());
    await press('Play the snap');
    expect(audition).toHaveBeenCalledTimes(2);
    await press('Move the snap to the tick');
    await press('Delete the tick');
    expect(screen.queryByLabelText('The waveform of the take')).not.toBeOnTheScreen();
  });

  it('goes on to make beats of the sounds', async () => {
    await openRecord();
    await recordTake(thump());
    await recordTake(crack());
    await press('Make beats');
    expect(mockReplace).toHaveBeenCalledWith({
      pathname: '/beat',
      params: { low: 'low-1', snap: 'snap-1' },
    });
  });

  it('hands on the song it was opened for, as the first beat of the sounds', async () => {
    mockParams.mockReturnValue({ style: 'amapiano', seed: '32' });
    await openRecord();
    await recordTake(thump());
    await press('Make beats');
    expect(mockReplace).toHaveBeenCalledWith({
      pathname: '/beat',
      params: { low: 'low-1', style: 'amapiano', seed: '32' },
    });
  });

  it('hands on no song that a link names wrong', async () => {
    mockParams.mockReturnValue({ style: 'polka', seed: '32' });
    await openRecord();
    await recordTake(thump());
    await press('Make beats');
    expect(mockReplace).toHaveBeenCalledWith({ pathname: '/beat', params: { low: 'low-1' } });
  });

  it('sends the person to Settings when the microphone is not allowed', async () => {
    const openSettings = jest.spyOn(Linking, 'openSettings').mockResolvedValue();
    jest.mocked(askForMicrophone).mockResolvedValueOnce(false);
    await openRecord();
    await press('Record');
    expect(screen.getByText(/Let it use the microphone in Settings/)).toBeOnTheScreen();
    await press('Open Settings');
    expect(openSettings).toHaveBeenCalled();
  });
});
