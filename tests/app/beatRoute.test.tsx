import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Alert, Linking, type AlertButton } from 'react-native';

import BeatRoute from '@/app/beat';
import * as rendering from '@/audio/export/renderSong';
import { PlayerProvider } from '@/audio/player/PlayerProvider';
import { SongPlayer } from '@/audio/player/songPlayer';
import { askForMicrophone, startTake } from '@/audio/recordings/microphone';
import { GENRES } from '@/domain/composer/genres';
import { seededRandom } from '@/domain/random/seededRandom';
import { DraftProvider } from '@/features/draft/DraftProvider';

import { clearDocuments } from '../support/memoryDocuments';
import { memoryDraftStore } from '../support/memoryDraftStore';
import { whistle } from '../support/sounds';

const mockReplace = jest.fn();
const mockParams = jest.fn<() => Record<string, string | string[]>>();

jest.mock('expo-router', () => ({
  ...jest.requireActual<typeof import('expo-router')>('expo-router'),
  useRouter: () => ({ replace: mockReplace }),
  useLocalSearchParams: () => mockParams(),
  Redirect: ({ href }: { href: string }) => {
    mockReplace(href);
    return null;
  },
  Stack: { Screen: () => null },
}));
jest.mock('expo-file-system', () => jest.requireActual('../support/memoryDocuments'));
jest.mock('@/platform/videoEncoder', () => ({
  ...jest.requireActual<object>('@/platform/videoEncoder'),
  encodeVideo: jest.fn(() => Promise.reject(new Error('No encoder in tests'))),
}));
jest.mock('@/audio/recordings/microphone', () => ({
  ...jest.requireActual<object>('@/audio/recordings/microphone'),
  askForMicrophone: jest.fn(() => Promise.resolve(true)),
  startTake: jest.fn(),
}));

const RECORDINGS = { low: 'low-1', snap: 'snap-1', tick: 'tick-1' };
const STYLE_NAMES = Object.values(GENRES).map((genre) => genre.name);

const settle = () => act(async () => {});
const press = async (name: RegExp | string) => {
  await fireEvent.press(screen.getByRole('button', { name }));
  await settle();
};

const openBeat = async ({
  params = RECORDINGS,
  draft,
}: { params?: Record<string, string | string[]>; draft?: string } = {}) => {
  mockParams.mockReturnValue(params);
  // The beats are picked at random; a seeded stream picks the same ones on every run.
  jest.spyOn(Math, 'random').mockImplementation(seededRandom(11));
  jest.spyOn(SongPlayer.prototype, 'play').mockResolvedValue('playing');
  jest.spyOn(SongPlayer.prototype, 'stop').mockImplementation(() => {});
  const drafts = memoryDraftStore(draft);
  await render(
    <PlayerProvider>
      <DraftProvider store={drafts.store}>
        <BeatRoute />
      </DraftProvider>
    </PlayerProvider>,
  );
  await settle();
  return drafts;
};

afterEach(() => {
  clearDocuments();
  jest.clearAllMocks();
  jest.restoreAllMocks();
});

describe('the beat screen', () => {
  it('shows the genre, the tempo, the sections and the steps of the beat playing', async () => {
    const play = await openBeat().then(() => jest.mocked(SongPlayer.prototype.play));
    expect(screen.getByText('BEAT 1')).toBeOnTheScreen();
    expect(STYLE_NAMES).toContain(screen.getByRole('header').props.children);
    expect(
      screen.getByText(/\d+ BPM · swing \d+% · [A-G]#? (major|minor|dorian|harmonic minor)/),
    ).toBeOnTheScreen();
    // A form may open on its verse or its hook, and a genre names its sections its own way.
    expect(screen.getByText(/^intro · .+ · outro$/)).toBeOnTheScreen();
    expect(screen.getByLabelText(/^The beat: low \d+ hits/)).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Stop' })).toBeOnTheScreen();
    expect(screen.getByRole('radio', { name: 'The hook', checked: true })).toBeOnTheScreen();
    expect(play).toHaveBeenLastCalledWith(expect.objectContaining({ mode: 'pattern' }));
  });

  it('makes the song a link names first, called by its title, with its genre beside it', async () => {
    await openBeat({ params: { ...RECORDINGS, style: 'amapiano', seed: '32' } });
    expect(screen.getByRole('header')).toHaveTextContent('Sax on the Rooftop');
    expect(screen.getByText(/^Amapiano · \d+ BPM · swing \d+% · /)).toBeOnTheScreen();
  });

  it('plays the whole song from its intro when asked, and the hook again', async () => {
    await openBeat();
    const play = jest.mocked(SongPlayer.prototype.play);
    await press('Stop');
    await fireEvent.press(screen.getByRole('radio', { name: /^Whole song, \d:\d\d$/ }));
    await settle();
    expect(play).toHaveBeenLastCalledWith(expect.objectContaining({ mode: 'song' }));
    expect(screen.getByRole('button', { name: 'Stop' })).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('radio', { name: 'The hook' }));
    await settle();
    expect(play).toHaveBeenLastCalledWith(expect.objectContaining({ mode: 'pattern' }));
  });

  it('makes another beat, and one more in place of a beat turned down', async () => {
    await openBeat();
    await press('Another beat');
    expect(screen.getByText('BEAT 2')).toBeOnTheScreen();
    await press('Never this beat again');
    expect(screen.getByText('BEAT 3')).toBeOnTheScreen();
  });

  it('likes the beat', async () => {
    await openBeat();
    await press('Like');
    expect(screen.getByText('Liked')).toBeOnTheScreen();
  });

  it('stops and plays', async () => {
    await openBeat();
    await press('Stop');
    await press('Play');
    expect(screen.getByRole('button', { name: 'Stop' })).toBeOnTheScreen();
  });

  it('opens the beat as the song in progress', async () => {
    const drafts = await openBeat();
    await press('Open in the studio');
    expect(drafts.state.current).toContain('kick.Recording = "low-1";');
    expect(mockReplace).toHaveBeenCalledWith('/studio/draft');
  });

  it('asks before the beat takes the place of a song in progress', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    const drafts = await openBeat({ draft: 'var song = new Song();' });
    await press('Open in the studio');
    expect(mockReplace).not.toHaveBeenCalled();
    expect(drafts.state.current).toBe('var song = new Song();');

    const buttons: AlertButton[] = alert.mock.lastCall?.[2] ?? [];
    await act(() => buttons.find((button) => button.text === 'Replace')?.onPress?.());
    await settle();
    expect(drafts.state.current).toContain('hat.Recording = "tick-1";');
    expect(mockReplace).toHaveBeenCalledWith('/studio/draft');
  });

  it('plays a tune whistled over the beats, and lets it go', async () => {
    jest.mocked(startTake).mockResolvedValue({
      stop: () =>
        Promise.resolve(
          whistle([
            { hz: 440, seconds: 0.3 },
            { hz: 523, seconds: 0.3 },
            { hz: 440, seconds: 0.4 },
          ]),
        ),
    });
    await openBeat();
    expect(screen.getByText(/every beat plays them as its hook/)).toBeOnTheScreen();
    await press('Whistle a tune');
    expect(screen.getByText('Listening. Hum or whistle now.')).toBeOnTheScreen();
    await press('Stop recording the tune');
    expect(
      screen.getByText(/^Every beat plays your tune as its hook, in [A-G]#? /),
    ).toBeOnTheScreen();
    await press('Play the beats without the tune');
    expect(screen.getByRole('button', { name: 'Whistle a tune' })).toBeOnTheScreen();
  });

  it('sends the person to Settings when the microphone is not allowed', async () => {
    const openSettings = jest.spyOn(Linking, 'openSettings').mockResolvedValue();
    jest.mocked(askForMicrophone).mockResolvedValueOnce(false);
    await openBeat();
    await press('Whistle a tune');
    expect(screen.getByText(/Let it use the microphone in Settings/)).toBeOnTheScreen();
    await press('Open Settings');
    expect(openSettings).toHaveBeenCalled();
  });

  it('says so when a video cannot be made', async () => {
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    jest
      .spyOn(rendering, 'renderSong')
      .mockResolvedValue({ channels: [new Float32Array(10)], sampleRate: 44_100 });
    await openBeat();
    await press('Make a video for reels');
    expect(screen.getByText('The video could not be made. Try again.')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Make a video for reels' })).toBeEnabled();
  });

  it('makes beats of only some sounds, with drums for the rest', async () => {
    const drafts = await openBeat({ params: { tick: 'tick-1' } });
    await press('Open in the studio');
    expect(drafts.state.current).toContain('hat.Recording = "tick-1";');
    expect(drafts.state.current).not.toContain('kick.Recording');
  });

  it('sends the person to record, when the link names no recording', async () => {
    await openBeat({ params: {} });
    expect(mockReplace).toHaveBeenCalledWith('/record');
  });

  it('sends the person to record, when the link names something else than recordings', async () => {
    await openBeat({ params: { low: 'low-1', snap: ['snap-1', 'snap-2'], tick: '../tick' } });
    expect(mockReplace).toHaveBeenCalledWith('/record');
  });
});
