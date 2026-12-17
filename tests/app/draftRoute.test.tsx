import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import DraftScreen from '@/app/studio/draft';
import { PlayerProvider } from '@/audio/player/PlayerProvider';
import { DraftProvider } from '@/features/draft/DraftProvider';
import { LessonsProvider } from '@/features/lessons/LessonsProvider';
import { OnboardingProvider } from '@/features/onboarding/OnboardingProvider';

import { memoryDraftStore } from '../support/memoryDraftStore';
import { memoryLessonsStore } from '../support/memoryLessonsStore';
import { memoryOnboardingStore } from '../support/memoryOnboardingStore';

const mockBack = jest.fn();
const mockDismissTo = jest.fn();

// The screen is rendered on its own, without its header or a stack to go back in.
jest.mock('expo-router', () => ({
  ...jest.requireActual<typeof import('expo-router')>('expo-router'),
  Stack: { Screen: () => null },
  useRouter: () => ({ back: mockBack, dismissTo: mockDismissTo }),
}));

const openDraft = async (code?: string) => {
  const draft = memoryDraftStore(code);
  await render(
    <GestureHandlerRootView>
      <PlayerProvider>
        <DraftProvider store={draft.store}>
          <LessonsProvider store={memoryLessonsStore().store}>
            <OnboardingProvider store={memoryOnboardingStore().store}>
              <DraftScreen />
            </OnboardingProvider>
          </LessonsProvider>
        </DraftProvider>
      </PlayerProvider>
    </GestureHandlerRootView>,
  );
  return draft;
};

describe('the draft screen', () => {
  it('opens the song being worked on in the studio', async () => {
    await openDraft(
      'var song = new Song();\nvar snare = song.Drum(Drums.Clap, "....x.......x...");',
    );
    expect(await screen.findByLabelText('snare, Clap')).toBeOnTheScreen();
  });

  it('says so when there is no song in progress, and leads back to the start', async () => {
    await openDraft();
    expect(await screen.findByText(/There is no song in progress/)).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Go to the start' }));
    expect(mockDismissTo).toHaveBeenCalledWith('/');
  });

  it('says why a saved song cannot be opened, and lets it be discarded', async () => {
    const draft = await openDraft('var song = new Banana();');
    expect(await screen.findByText(/Your song could not be opened/)).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Discard it' }));
    expect(mockBack).toHaveBeenCalled();
    await waitFor(() => expect(draft.state.current).toBeUndefined());
  });
});
