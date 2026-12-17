import { describe, expect, it, jest } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import { useLocalSearchParams } from 'expo-router';

import StudioScreen from '@/app/studio/[id]';
import { PlayerProvider } from '@/audio/player/PlayerProvider';
import { DraftProvider } from '@/features/draft/DraftProvider';
import { LessonsProvider } from '@/features/lessons/LessonsProvider';
import { OnboardingProvider } from '@/features/onboarding/OnboardingProvider';

import { memoryDraftStore } from '../support/memoryDraftStore';
import { memoryLessonsStore } from '../support/memoryLessonsStore';
import { memoryOnboardingStore } from '../support/memoryOnboardingStore';

// The screen is rendered on its own: the test gives the id the URL would, and drops the header.
jest.mock('expo-router', () => ({
  ...jest.requireActual<typeof import('expo-router')>('expo-router'),
  useLocalSearchParams: jest.fn(),
  Stack: { Screen: () => null },
}));

const openStudio = async (id: string, start?: string) => {
  jest.mocked(useLocalSearchParams).mockReturnValue(start === undefined ? { id } : { id, start });
  await render(
    <PlayerProvider>
      <DraftProvider store={memoryDraftStore().store}>
        <LessonsProvider store={memoryLessonsStore().store}>
          <OnboardingProvider store={memoryOnboardingStore().store}>
            <StudioScreen />
          </OnboardingProvider>
        </LessonsProvider>
      </DraftProvider>
    </PlayerProvider>,
  );
};

describe('the studio screen', () => {
  it('opens a built-in song by its id', async () => {
    await openStudio('house');
    expect(screen.getByLabelText('Play')).toBeOnTheScreen();
    expect(screen.getByLabelText('kick, 909 Kick')).toBeOnTheScreen();
  });

  it('starts the lesson it is opened for', async () => {
    await openStudio('empty', 'lesson-0');
    expect(screen.getByText('Lesson 1 of 9, step 1 of 3')).toBeOnTheScreen();
  });

  it('says so when there is no such song', async () => {
    await openStudio('nothing');
    expect(screen.getByText('There is no song called “nothing”.')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Go to the start' })).toBeOnTheScreen();
  });
});
