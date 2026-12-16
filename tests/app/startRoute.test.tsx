import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react-native';

import StartScreen from '@/app/index';
import { PlayerProvider } from '@/audio/player/PlayerProvider';
import { DraftProvider } from '@/features/draft/DraftProvider';
import { OnboardingProvider } from '@/features/onboarding/OnboardingProvider';
import type { Onboarding } from '@/storage/onboardingFile';

import { memoryDraftStore } from '../support/memoryDraftStore';
import { memoryOnboardingStore } from '../support/memoryOnboardingStore';

const mockPush = jest.fn();

// The screen is rendered on its own: it draws no header, and moves are recorded.
jest.mock('expo-router', () => ({
  ...jest.requireActual<typeof import('expo-router')>('expo-router'),
  useRouter: () => ({ push: mockPush }),
  Stack: { Screen: () => null },
}));

const WELCOMED: Onboarding = { isWelcomed: true, helperAnswer: undefined };

const openStart = async ({
  onboarding = WELCOMED,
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
  it('welcomes the first time, and starts the first lesson from it', async () => {
    const saved = await openStart({ onboarding: { isWelcomed: false, helperAnswer: undefined } });
    expect(screen.getByText('Make music. Read it as code.')).toBeOnTheScreen();
    await press(/^Make my first beat/);

    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/studio/[id]',
      params: { id: 'empty', start: 'lesson-0' },
    });
    expect(screen.queryByTestId('welcome')).not.toBeOnTheScreen();
    expect(saved.at(-1)).toMatchObject({ isWelcomed: true });
  });

  it('welcomes again only when Learn is pressed', async () => {
    await openStart();
    expect(screen.queryByTestId('welcome')).not.toBeOnTheScreen();

    await press(/^Learn\./);
    await press(/^Listen first/);
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/studio/[id]',
      params: { id: 'neon-rooftop', start: 'listen' },
    });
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
