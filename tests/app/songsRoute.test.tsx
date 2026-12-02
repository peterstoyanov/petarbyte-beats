import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import SongsScreen from '@/app/index';
import { PlayerProvider } from '@/audio/player/PlayerProvider';
import { DraftProvider } from '@/features/draft/DraftProvider';
import { OnboardingProvider } from '@/features/onboarding/OnboardingProvider';
import type { Onboarding } from '@/storage/onboardingFile';

import { memoryDraftStore } from '../support/memoryDraftStore';
import { memoryOnboardingStore } from '../support/memoryOnboardingStore';

const mockPush = jest.fn();

// The screen is rendered on its own: its header is drawn as its buttons, and moves are recorded.
jest.mock('expo-router', () => ({
  ...jest.requireActual<typeof import('expo-router')>('expo-router'),
  useRouter: () => ({ push: mockPush }),
  Stack: {
    Screen: ({ options }: { options: { headerRight?: () => ReactNode } }) =>
      options.headerRight?.() ?? null,
  },
}));

const openSongs = async (onboarding?: Onboarding) => {
  const { store, saved } = memoryOnboardingStore(onboarding);
  await render(
    <PlayerProvider>
      <DraftProvider store={memoryDraftStore().store}>
        <OnboardingProvider store={store}>
          <SongsScreen />
        </OnboardingProvider>
      </DraftProvider>
    </PlayerProvider>,
  );
  await act(async () => {});
  return saved;
};

afterEach(() => {
  mockPush.mockClear();
});

describe('the song list', () => {
  it('welcomes the first time, and starts the first lesson from it', async () => {
    const saved = await openSongs();
    expect(screen.getByText('Make music. Read it as code.')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: /^Make my first beat/ }));

    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/studio/[id]',
      params: { id: 'empty', start: 'lesson-0' },
    });
    expect(screen.queryByTestId('welcome')).not.toBeOnTheScreen();
    expect(saved.at(-1)).toMatchObject({ isWelcomed: true });
  });

  it('welcomes again only when Learn is pressed', async () => {
    await openSongs({ isWelcomed: true, helperAnswer: undefined });
    expect(screen.queryByTestId('welcome')).not.toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Learn: ways to start' }));
    await fireEvent.press(screen.getByRole('button', { name: /^Listen first/ }));
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/studio/[id]',
      params: { id: 'neon-rooftop', start: 'listen' },
    });
  });

  it('opens the credits from the end of the list', async () => {
    await openSongs({ isWelcomed: true, helperAnswer: undefined });
    await fireEvent.press(screen.getByRole('button', { name: 'About and credits' }));
    expect(mockPush).toHaveBeenCalledWith('/about');
  });
});
