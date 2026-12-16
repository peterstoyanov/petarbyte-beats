import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Linking } from 'react-native';

import RecordRoute from '@/app/record';
import { PlayerProvider } from '@/audio/player/PlayerProvider';
import { SongPlayer } from '@/audio/player/songPlayer';
import { askForMicrophone, startTake } from '@/audio/recordings/microphone';

import { clearDocuments } from '../support/memoryDocuments';

const mockReplace = jest.fn();

jest.mock('expo-router', () => ({
  ...jest.requireActual<typeof import('expo-router')>('expo-router'),
  useRouter: () => ({ replace: mockReplace }),
  Stack: { Screen: () => null },
}));
jest.mock('expo-file-system', () => jest.requireActual('../support/memoryDocuments'));
jest.mock('@/audio/recordings/microphone', () => ({
  ...jest.requireActual<object>('@/audio/recordings/microphone'),
  askForMicrophone: jest.fn(() => Promise.resolve(true)),
  startTake: jest.fn(),
}));

const SAMPLE_RATE = 44_100;
const KNOCK = {
  samples: Float32Array.from({ length: SAMPLE_RATE / 4 }, (_, index) =>
    index < 2000 ? Math.sin(index / 3) * 0.8 : 0,
  ),
  sampleRate: SAMPLE_RATE,
};

const openRecord = async () => {
  jest.spyOn(SongPlayer.prototype, 'audition').mockResolvedValue();
  jest.mocked(startTake).mockResolvedValue({ stop: () => Promise.resolve(KNOCK) });
  await render(
    <PlayerProvider>
      <RecordRoute />
    </PlayerProvider>,
  );
  await settle();
};

const settle = () => act(async () => {});
const press = async (name: RegExp | string) => {
  await fireEvent.press(screen.getByRole('button', { name }));
  await settle();
};

/** Records each of the three sounds, going on after each. */
const recordAll = async () => {
  for (const next of ['Next sound', 'Next sound', 'Make the beat']) {
    await press('Record');
    await press('Stop recording');
    await press(next);
  }
};

afterEach(() => {
  clearDocuments();
  jest.clearAllMocks();
  jest.restoreAllMocks();
});

describe('the record screen', () => {
  it('asks for one sound at a time', async () => {
    await openRecord();
    expect(screen.getByText('SOUND 1 OF 3')).toBeOnTheScreen();
    expect(screen.getByRole('header')).toHaveTextContent('A low thump');

    await press('Record');
    await press('Stop recording');
    expect(screen.getByLabelText('The waveform of the take')).toBeOnTheScreen();
    await press('Next sound');
    expect(screen.getByRole('header')).toHaveTextContent('A sharp crack');
  });

  it('goes on to make beats of the sounds', async () => {
    await openRecord();
    await recordAll();
    expect(mockReplace).toHaveBeenCalledWith({
      pathname: '/beat',
      params: { low: 'low-1', snap: 'snap-1', tick: 'tick-1' },
    });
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
