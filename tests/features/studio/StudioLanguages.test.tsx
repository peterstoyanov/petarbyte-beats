import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { PlayerProvider } from '@/audio/player/PlayerProvider';
import { SongPlayer } from '@/audio/player/songPlayer';
import { DraftProvider } from '@/features/draft/DraftProvider';
import { LanguageProvider } from '@/features/language/LanguageProvider';
import { LessonsProvider } from '@/features/lessons/LessonsProvider';
import { OnboardingProvider } from '@/features/onboarding/OnboardingProvider';
import { Studio } from '@/features/studio/Studio';
import type { LanguageChoice } from '@/storage/languageFile';
import { NEW_ONBOARDING } from '@/storage/onboardingFile';

import { songFrom } from '../../domain/editing/songFrom';
import { memoryDraftStore } from '../../support/memoryDraftStore';
import { memoryLessonsStore } from '../../support/memoryLessonsStore';
import { memoryOnboardingStore } from '../../support/memoryOnboardingStore';

const SONG = songFrom(
  'var song = new Song(bpm: 120);',
  'var kick = song.Drum(Drums.Kick808, "x...............");',
  'var lead = song.Instrument(Instruments.Pluck);',
  'lead.Play(0, 2, "C4");',
);

const inLanguage = (choice: LanguageChoice) => ({
  load: async () => choice,
  save: async () => {},
});

const renderStudio = async (choice: LanguageChoice) => {
  jest.spyOn(SongPlayer.prototype, 'play').mockResolvedValue('playing');
  jest.spyOn(SongPlayer.prototype, 'update').mockImplementation(() => {});
  jest.spyOn(SongPlayer.prototype, 'audition').mockResolvedValue();
  jest.spyOn(SongPlayer.prototype, 'auditionNote').mockResolvedValue();
  await render(
    <GestureHandlerRootView>
      <LanguageProvider store={inLanguage(choice)}>
        <PlayerProvider>
          <DraftProvider store={memoryDraftStore().store}>
            <LessonsProvider store={memoryLessonsStore().store}>
              <OnboardingProvider store={memoryOnboardingStore(NEW_ONBOARDING).store}>
                <Studio initialSong={SONG} onOpenSong={jest.fn()} />
              </OnboardingProvider>
            </LessonsProvider>
          </DraftProvider>
        </PlayerProvider>
      </LanguageProvider>
    </GestureHandlerRootView>,
  );
  await act(async () => {});
};

afterEach(() => {
  jest.restoreAllMocks();
});

describe('the studio in other languages', () => {
  it('speaks Bulgarian in the beat, and names the sounds a Bulgarian producer would', async () => {
    await renderStudio('bg');

    expect(screen.getByRole('tab', { name: 'Ритъм' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Пусни' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'kick, Кик 808' })).toBeOnTheScreen();
    expect(screen.getByLabelText('kick, стъпка 1')).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Добави канал' }));
    expect(screen.getByText('Барабани')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Пляскане' }));
    await act(async () => {});

    expect(screen.getByText('Пляскане е добавен като „clap“.')).toBeOnTheScreen();
  });

  it('speaks German in the song, the mix and the sliders', async () => {
    await renderStudio('de');

    await fireEvent.press(screen.getByRole('tab', { name: 'Song' }));
    expect(screen.getByText('Tonart')).toBeOnTheScreen();
    expect(screen.getByText('Teilen')).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('tab', { name: 'Mix' }));
    expect(screen.getByText('Kanäle')).toBeOnTheScreen();
    expect(screen.getByRole('adjustable', { name: 'kick Lautstärke' })).toBeOnTheScreen();
    expect(screen.getByRole('adjustable', { name: 'Gesamtlautstärke' })).toBeOnTheScreen();
  });

  it('speaks Spanish in the piano roll', async () => {
    await renderStudio('es');

    await fireEvent.press(screen.getByRole('tab', { name: 'Notas' }));
    expect(screen.getByRole('button', { name: /^Herramientas: Una nota/u })).toBeOnTheScreen();
  });
});
