import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { PlayerProvider } from '@/audio/player/PlayerProvider';
import { SongPlayer } from '@/audio/player/songPlayer';
import type { Take } from '@/domain/recording/shapeTake';
import { requireRecordingName } from '@/domain/song/ids';
import { memorySource } from '@/domain/sounds/soundFont/byteSource';
import { oneRecordingInstrument } from '@/domain/sounds/yourInstrument';
import { DraftProvider } from '@/features/draft/DraftProvider';
import { LessonsProvider } from '@/features/lessons/LessonsProvider';
import { OnboardingProvider } from '@/features/onboarding/OnboardingProvider';
import { Studio } from '@/features/studio/Studio';
import type { PickedFile } from '@/platform/pickFile';
import { fileInstrumentStore } from '@/storage/instrumentFiles';
import { NEW_ONBOARDING } from '@/storage/onboardingFile';
import { fileRecordingStore } from '@/storage/recordingFiles';

import { songFrom } from '../../domain/editing/songFrom';
import { pianoBytes } from '../../domain/sounds/soundFont/piano';
import { clearDocuments } from '../../support/memoryDocuments';
import { memoryDraftStore } from '../../support/memoryDraftStore';
import { memoryLessonsStore } from '../../support/memoryLessonsStore';
import { memoryOnboardingStore } from '../../support/memoryOnboardingStore';
import { whistle } from '../../support/sounds';

const mockPick = jest.fn<() => Promise<PickedFile | undefined>>();
const mockDecode = jest.fn<(uri: string) => Promise<Take>>();

jest.mock('expo-file-system', () => jest.requireActual('../../support/memoryDocuments'));
jest.mock('@/platform/pickFile', () => ({ pickFile: () => mockPick() }));
jest.mock('@/audio/recordings/decodeFile', () => ({
  decodeFile: (uri: string) => mockDecode(uri),
}));

const SONG = songFrom(
  'var song = new Song(bpm: 120);',
  'var kick = song.Drum(Drums.Kick808, "x...............");',
  'var lead = song.Instrument(Instruments.Pluck);',
  'lead.Play(0, 2, "C4");',
);
const TAKE = { samples: new Float32Array([0, 0.5, -0.5, 0]), sampleRate: 44_100 };
const RECORDING = { file: '0.wav', take: () => Promise.resolve(TAKE) };

const picked = (name: string, bytes: Uint8Array): PickedFile => ({
  ...memorySource(bytes),
  name,
  uri: `file:///${name}`,
  discard: () => {},
});

const renderStudio = async () => {
  const player = {
    play: jest.spyOn(SongPlayer.prototype, 'play').mockResolvedValue('playing'),
    audition: jest.spyOn(SongPlayer.prototype, 'audition').mockResolvedValue(),
    auditionNote: jest.spyOn(SongPlayer.prototype, 'auditionNote').mockResolvedValue(),
    auditionInstrument: jest.spyOn(SongPlayer.prototype, 'auditionInstrument').mockResolvedValue(),
  };
  jest.spyOn(SongPlayer.prototype, 'update').mockImplementation(() => {});
  await render(
    <GestureHandlerRootView>
      <PlayerProvider>
        <DraftProvider store={memoryDraftStore().store}>
          <LessonsProvider store={memoryLessonsStore().store}>
            <OnboardingProvider store={memoryOnboardingStore(NEW_ONBOARDING).store}>
              <Studio initialSong={SONG} onOpenSong={() => {}} />
            </OnboardingProvider>
          </LessonsProvider>
        </DraftProvider>
      </PlayerProvider>
    </GestureHandlerRootView>,
  );
  return player;
};

const settle = () => act(async () => {});

afterEach(() => {
  clearDocuments();
  jest.restoreAllMocks();
});

describe('Studio with sounds of your own', () => {
  it('adds a channel playing a hit of your own, and lets it be heard first', async () => {
    await fileRecordingStore.save(requireRecordingName('door-slam'), TAKE);
    const player = await renderStudio();
    await fireEvent.press(screen.getByRole('button', { name: 'Add channel' }));
    const hear = await screen.findByRole('button', { name: 'Hear Door slam' });
    await fireEvent.press(hear);
    await settle();
    expect(player.audition).toHaveBeenLastCalledWith(
      expect.objectContaining({
        channel: expect.objectContaining({ sound: 'clap', recording: 'door-slam' }),
      }),
    );

    await fireEvent.press(screen.getByRole('button', { name: /^Door slam/ }));
    await settle();
    expect(screen.getByText('Added Door slam as "clap".')).toBeOnTheScreen();
    expect(screen.getByLabelText('clap, step 1')).toBeOnTheScreen();
  });

  it("makes an instrument play one of your own from its settings, and shows it as the channel's", async () => {
    await fileInstrumentStore.save(
      requireRecordingName('theremin'),
      oneRecordingInstrument({ file: '0.wav', rootKey: 48, releaseSeconds: 0.8 }),
      [RECORDING],
    );
    const player = await renderStudio();
    await fireEvent(screen.getByRole('button', { name: 'lead, Pluck' }), 'longPress');
    await fireEvent.press(screen.getByRole('button', { name: 'Change the sound of lead' }));
    // An instrument is offered instruments of your own, never hits.
    await fireEvent.press(await screen.findByRole('button', { name: 'Hear Theremin' }));
    await settle();
    expect(player.auditionNote).toHaveBeenLastCalledWith(
      expect.objectContaining({
        channel: expect.objectContaining({ recording: 'theremin', releaseSeconds: 0.8 }),
      }),
    );

    await fireEvent.press(screen.getByRole('button', { name: /^Theremin/ }));
    expect(screen.getByText('Theremin')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Change the sound of lead' }));
    expect(await screen.findByRole('button', { name: /^Theremin/ })).toBeSelected();
    expect(screen.getByRole('button', { name: 'Pluck' })).not.toBeSelected();
  });

  it('brings a recording in from a file as an instrument, and adds a channel playing it', async () => {
    mockPick.mockResolvedValue(picked('Whistle.wav', new TextEncoder().encode('ID3 not a font')));
    mockDecode.mockResolvedValue(whistle([{ hz: 440, seconds: 1 }]));
    const player = await renderStudio();
    await fireEvent.press(screen.getByRole('button', { name: 'Add channel' }));
    await fireEvent.press(await screen.findByRole('button', { name: /^Bring in a sound/ }));
    await settle();

    expect(screen.getByRole('header', { name: 'Bring in a sound' })).toBeOnTheScreen();
    expect(screen.getByRole('radio', { name: 'An instrument' })).toBeChecked();
    expect(screen.getByText('A4')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'A semitone higher' }));
    expect(screen.getByText('A#4')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Hear' }));
    await settle();
    expect(player.auditionInstrument).toHaveBeenCalled();

    await fireEvent.press(screen.getByRole('button', { name: 'Add to your sounds' }));
    await settle();
    await waitFor(() => expect(screen.getByText('Added Whistle as "piano".')).toBeOnTheScreen());
    await expect(fileInstrumentStore.names()).resolves.toEqual(new Set(['whistle']));
  });

  it('brings in an instrument of a SoundFont, picked from its presets', async () => {
    mockPick.mockResolvedValue(picked('Little Piano.sf2', pianoBytes()));
    await renderStudio();
    await fireEvent.press(screen.getByRole('button', { name: 'Add channel' }));
    await fireEvent.press(await screen.findByRole('button', { name: /^Bring in a sound/ }));
    await settle();

    expect(screen.getByRole('button', { name: 'Add to your sounds' })).toBeDisabled();
    await fireEvent.press(screen.getByRole('button', { name: /^Grand piano/ }));
    expect(screen.getByLabelText('Name')).toHaveDisplayValue('Grand piano');
    await fireEvent.press(screen.getByRole('button', { name: 'Add to your sounds' }));
    await settle();
    await waitFor(() =>
      expect(screen.getByText('Added Grand piano as "piano".')).toBeOnTheScreen(),
    );
  });

  it('says why a file could not be brought in, and offers another', async () => {
    mockPick.mockResolvedValue(picked('notes.txt', new TextEncoder().encode('hello')));
    mockDecode.mockRejectedValue(new Error('Unknown format'));
    await renderStudio();
    await fireEvent.press(screen.getByRole('button', { name: 'Add channel' }));
    await fireEvent.press(await screen.findByRole('button', { name: /^Bring in a sound/ }));
    await settle();
    expect(screen.getByText(/not a sound the phone can play/)).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Pick another file' })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.getByRole('header', { name: 'Add a channel' })).toBeOnTheScreen();
  });
});
