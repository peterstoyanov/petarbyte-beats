import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import type { NativeStackNavigationOptions } from 'expo-router';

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
    // The header is drawn as iOS 26+ draws it: its items.
    Screen: ({ options }: { options: NativeStackNavigationOptions }) => {
      const { Fragment: MockFragment } = jest.requireActual<typeof import('react')>('react');
      const items = [
        ...(options.unstable_headerLeftItems?.({ canGoBack: false }) ?? []),
        ...(options.unstable_headerRightItems?.({ canGoBack: false }) ?? []),
      ];
      return items.map((item, index) =>
        item.type === 'custom' ? <MockFragment key={index}>{item.element}</MockFragment> : null,
      );
    },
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

  it('changes the look from the header', async () => {
    await openSongs({ isWelcomed: true, helperAnswer: undefined });
    await fireEvent.press(screen.getByRole('button', { name: 'Change the look' }));
    expect(screen.getByTestId('themes')).toBeOnTheScreen();
  });
});
