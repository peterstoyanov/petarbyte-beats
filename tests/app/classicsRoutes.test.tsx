import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { useLocalSearchParams } from 'expo-router';
import type { ReactElement } from 'react';

import ClassicThemeScreen from '@/app/classics/[id]';
import ClassicsScreen from '@/app/classics/index';
import QuizScreen from '@/app/classics/quiz';
import ClassicStudioScreen from '@/app/studio/classic/[id]';
import { PlayerProvider } from '@/audio/player/PlayerProvider';
import { SongPlayer } from '@/audio/player/songPlayer';
import { LEVELS } from '@/domain/classics/classics';
import { choiceLabel } from '@/domain/classics/quiz';
import { ClassicsProvider } from '@/features/classics/ClassicsProvider';
import { DraftProvider } from '@/features/draft/DraftProvider';
import { LessonsProvider } from '@/features/lessons/LessonsProvider';
import { OnboardingProvider } from '@/features/onboarding/OnboardingProvider';

import { memoryClassicsStore } from '../support/memoryClassicsStore';
import { memoryDraftStore } from '../support/memoryDraftStore';
import { memoryLessonsStore } from '../support/memoryLessonsStore';
import { memoryOnboardingStore } from '../support/memoryOnboardingStore';

const mockPush = jest.fn();

// The screens are rendered on their own: the test gives the id the URL would, and drops the header.
jest.mock('expo-router', () => ({
  ...jest.requireActual<typeof import('expo-router')>('expo-router'),
  useLocalSearchParams: jest.fn(),
  useRouter: () => ({ push: mockPush }),
  Stack: { Screen: () => null },
}));

const renderInApp = async (screenElement: ReactElement, id = '') => {
  jest.mocked(useLocalSearchParams).mockReturnValue({ id });
  await render(
    <PlayerProvider>
      <DraftProvider store={memoryDraftStore().store}>
        <LessonsProvider store={memoryLessonsStore().store}>
          <ClassicsProvider store={memoryClassicsStore().store}>
            <OnboardingProvider store={memoryOnboardingStore().store}>
              {screenElement}
            </OnboardingProvider>
          </ClassicsProvider>
        </LessonsProvider>
      </DraftProvider>
    </PlayerProvider>,
  );
  await act(async () => {});
};

afterEach(() => {
  jest.clearAllMocks();
  jest.restoreAllMocks();
});

describe('the classics screens', () => {
  it('open a theme and the quiz from the list', async () => {
    await renderInApp(<ClassicsScreen />);
    const first = LEVELS[0]?.themes[0];
    if (first === undefined) throw new Error('A first theme.');
    await fireEvent.press(
      screen.getByRole('button', { name: `${choiceLabel(first, 'en')}, ${first.movement}` }),
    );
    expect(mockPush).toHaveBeenCalledWith({ pathname: '/classics/[id]', params: { id: first.id } });
    await fireEvent.press(screen.getByRole('button', { name: /^Name that symphony/ }));
    expect(mockPush).toHaveBeenCalledWith('/classics/quiz');
  });

  it('open a theme by its id, and from it the studio', async () => {
    await renderInApp(<ClassicThemeScreen />, 'mozart-40');
    await fireEvent.press(screen.getByRole('button', { name: 'Open it in the studio' }));
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/studio/classic/[id]',
      params: { id: 'mozart-40', instrument: 'violins' },
    });
  });

  it('say so when there is no such theme', async () => {
    await renderInApp(<ClassicThemeScreen />, 'nothing');
    expect(screen.getByText('There is no theme called “nothing”.')).toBeOnTheScreen();
    await renderInApp(<ClassicStudioScreen />, 'nothing');
    expect(screen.getByText('There is no theme called “nothing”.')).toBeOnTheScreen();
  });

  it('open a theme from the quiz to learn it', async () => {
    jest.spyOn(SongPlayer.prototype, 'play').mockResolvedValue('playing');
    jest.spyOn(SongPlayer.prototype, 'stop').mockImplementation(() => {});
    jest.spyOn(SongPlayer.prototype, 'currentStep').mockReturnValue(undefined);
    await renderInApp(<QuizScreen />);
    const [firstChoice] = screen.getAllByRole('button', { name: /^\w+, / });
    if (firstChoice === undefined) throw new Error('A choice.');
    await fireEvent.press(firstChoice);
    await fireEvent.press(screen.getByRole('button', { name: 'Learn this theme' }));
    expect(mockPush).toHaveBeenCalledWith(expect.objectContaining({ pathname: '/classics/[id]' }));
  });

  it('open a theme in the studio as a song', async () => {
    await renderInApp(<ClassicStudioScreen />, 'mozart-40');
    expect(screen.getByLabelText('Play')).toBeOnTheScreen();
    expect(screen.getAllByLabelText(/^theme, /).length).toBeGreaterThan(0);
  });
});
