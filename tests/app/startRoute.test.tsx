import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react-native';

import StartScreen from '@/app/index';
import { PlayerProvider } from '@/audio/player/PlayerProvider';
import { DraftProvider } from '@/features/draft/DraftProvider';
import { OnboardingProvider } from '@/features/onboarding/OnboardingProvider';
import { NEW_ONBOARDING, type Onboarding } from '@/storage/onboardingFile';

import { memoryDraftStore } from '../support/memoryDraftStore';
import { memoryOnboardingStore } from '../support/memoryOnboardingStore';

const mockPush = jest.fn();

// The screen is rendered on its own: it draws no header, and moves are recorded.
jest.mock('expo-router', () => ({
  ...jest.requireActual<typeof import('expo-router')>('expo-router'),
  useRouter: () => ({ push: mockPush }),
  Stack: { Screen: () => null },
}));

const ANSWERED: Onboarding = { ...NEW_ONBOARDING, path: 'music-and-code' };
const NEW: Onboarding = NEW_ONBOARDING;

const openStart = async ({
  onboarding = ANSWERED,
  draft,
}: { onboarding?: Onboarding; draft?: string } = {}) => {
  const { store, saved } = memoryOnboardingStore(onboarding);
  await render(
    <PlayerProvider>
      <DraftProvider store={memoryDraftStore(draft).store}>
        <OnboardingProvider store={store}>
          <StartScreen />
        </OnboardingProvider>
      </DraftProvider>
    </PlayerProvider>,
  );
  await act(async () => {});
  return saved;
};

const press = (name: RegExp | string) => fireEvent.press(screen.getByRole('button', { name }));

afterEach(() => {
  mockPush.mockClear();
});

describe('the start screen', () => {
  it('counts each visit, and stays clear of Floppy on the first', async () => {
    const saved = await openStart();
    expect(saved.at(-1)).toMatchObject({ visits: 1 });
    expect(screen.queryByText('FLOPPY')).not.toBeOnTheScreen();
  });

  it('has Floppy drop by now and then, with a tip that leads somewhere', async () => {
    await openStart({ onboarding: { ...ANSWERED, visits: 1 } });
    expect(screen.getByText('FLOPPY')).toBeOnTheScreen();
    expect(screen.getByText(/^Not sure where to start\?/)).toBeOnTheScreen();
    await press('Show me');
    expect(mockPush).toHaveBeenCalledWith('/tour');
    expect(screen.queryByText('FLOPPY')).not.toBeOnTheScreen();
  });

  it('sends Floppy away when asked', async () => {
    await openStart({ onboarding: { ...ANSWERED, visits: 4 } });
    expect(screen.getByText(/^Hum a tune/)).toBeOnTheScreen();
    await press('Not now, Floppy');
    expect(screen.queryByText('FLOPPY')).not.toBeOnTheScreen();
    expect(mockPush).not.toHaveBeenCalled();
  });

  it('opens the tour and the manifesto', async () => {
    await openStart();
    await press(/^What it can do\./);
    await press(/^Manifesto\./);
    expect(mockPush.mock.calls).toEqual([['/tour'], ['/manifesto']]);
  });

  it('opens the first time on the idea, a beat written as code, and one way on', async () => {
    await openStart({ onboarding: NEW });
    expect(screen.getByRole('header')).toHaveTextContent('Every beat is code.');
    expect(screen.getByRole('image', { name: /^A beat written as code/ })).toBeOnTheScreen();
    expect(screen.getByText('No account · No ads · No tracking')).toBeOnTheScreen();
    expect(screen.queryByTestId('welcome')).not.toBeOnTheScreen();
  });

  it('asks what the person wants to make once they begin, and keeps the answer', async () => {
    const saved = await openStart({ onboarding: NEW });
    await press('Begin');
    expect(screen.getByRole('header')).toHaveTextContent('What do you want to make?');
    expect(screen.queryByTestId('welcome')).not.toBeOnTheScreen();

    await press(/^Beats from my sounds\./);
    expect(saved.at(-1)).toMatchObject({ path: 'own-sounds' });
    expect(screen.getByRole('header')).toHaveTextContent(/Your sounds\./);
    await press(/^Your sounds\./);
    expect(mockPush).toHaveBeenCalledWith('/record');
  });

  it('draws nothing until it knows whether to ask', async () => {
    const store = { load: () => new Promise<Onboarding>(() => {}), save: async () => {} };
    await render(
      <PlayerProvider>
        <DraftProvider store={memoryDraftStore().store}>
          <OnboardingProvider store={store}>
            <StartScreen />
          </OnboardingProvider>
        </DraftProvider>
      </PlayerProvider>,
    );
    expect(screen.queryByRole('header')).not.toBeOnTheScreen();
  });

  it('draws nothing until the song in progress is read, so no card arrives late', async () => {
    const draftStore = { ...memoryDraftStore().store, load: () => new Promise<string>(() => {}) };
    await render(
      <PlayerProvider>
        <DraftProvider store={draftStore}>
          <OnboardingProvider store={memoryOnboardingStore(ANSWERED).store}>
            <StartScreen />
          </OnboardingProvider>
        </DraftProvider>
      </PlayerProvider>,
    );
    await act(async () => {});
    expect(screen.queryByRole('header')).not.toBeOnTheScreen();
  });

  it('asks again when the path is to be changed, without the first screen', async () => {
    const saved = await openStart();
    await press('Change what you want to make');
    expect(screen.getByRole('header')).toHaveTextContent('What do you want to make?');
    await press(/^Only code\./);
    expect(saved.at(-1)).toMatchObject({ path: 'code-only' });
    expect(screen.getByRole('header')).toHaveTextContent(/Music as code\./);
  });

  it('welcomes to the lessons only when Learn is pressed', async () => {
    await openStart();
    expect(screen.queryByTestId('welcome')).not.toBeOnTheScreen();

    await press(/^Learn\./);
    await press(/^Make my first beat/);
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/studio/[id]',
      params: { id: 'empty', start: 'lesson-0' },
    });
    expect(screen.queryByTestId('welcome')).not.toBeOnTheScreen();
  });

  it('starts a new beat on the empty song', async () => {
    await openStart();
    await press(/^New beat\./);
    expect(mockPush).toHaveBeenCalledWith({ pathname: '/studio/[id]', params: { id: 'empty' } });
  });

  it('records your sounds', async () => {
    await openStart();
    await press(/^Your sounds\./);
    expect(mockPush).toHaveBeenCalledWith('/record');
  });

  it('opens the songs', async () => {
    await openStart();
    await press(/^Songs\./);
    expect(mockPush).toHaveBeenCalledWith('/songs');
  });

  it('carries on with the song in progress', async () => {
    await openStart({ draft: 'var song = new Song();' });
    await press(/^Your song\./);
    expect(mockPush).toHaveBeenCalledWith('/studio/draft');
  });

  it('opens the credits', async () => {
    await openStart();
    await press('About and credits');
    expect(mockPush).toHaveBeenCalledWith('/about');
  });

  it('changes the look', async () => {
    await openStart();
    await press('Change the look');
    expect(screen.getByTestId('themes')).toBeOnTheScreen();
  });
});
