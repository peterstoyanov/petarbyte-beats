import { describe, expect, it, jest } from '@jest/globals';
import { act, render, screen } from '@testing-library/react-native';

import { PlayerProvider } from '@/audio/player/PlayerProvider';
import { findTheme, THEMES, type ClassicTheme } from '@/domain/classics/classics';
import { ClassicsHome } from '@/features/classics/ClassicsHome';
import { ClassicsProvider } from '@/features/classics/ClassicsProvider';
import { ThemeScreen } from '@/features/classics/ThemeScreen';
import { LanguageProvider } from '@/features/language/LanguageProvider';
import type { LanguageChoice } from '@/storage/languageFile';

import { memoryClassicsStore } from '../../support/memoryClassicsStore';

const inLanguage = (choice: LanguageChoice) => ({
  load: async () => choice,
  save: async () => {},
});

const fate = (() => {
  const found = findTheme('beethoven-5-fate');
  if (found === undefined) throw new Error('No Fifth.');
  return found;
})();

describe('Learn the classics in other languages', () => {
  it('tells a theme in Bulgarian: composer, title, key, ways to learn and story', async () => {
    await render(
      <LanguageProvider store={inLanguage('bg')}>
        <PlayerProvider>
          <ClassicsProvider store={memoryClassicsStore().store}>
            <ThemeScreen theme={fate} onOpenInStudio={jest.fn<(theme: ClassicTheme) => void>()} />
          </ClassicsProvider>
        </PlayerProvider>
      </LanguageProvider>,
    );
    await act(async () => {});

    expect(screen.getByText(/^Лудвиг ван Бетовен · 1770–1827/u)).toBeOnTheScreen();
    expect(screen.getByRole('header', { name: 'Симфония № 5 в до минор' })).toBeOnTheScreen();
    expect(screen.getByText(/^до минор · /u)).toBeOnTheScreen();
    expect(screen.getByText(/^Три кратки ноти и една дълга/u)).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Чуй темата' })).toBeOnTheScreen();
    expect(screen.getByText('Историята')).toBeOnTheScreen();
  });

  it('lists the levels in German', async () => {
    await render(
      <LanguageProvider store={inLanguage('de')}>
        <ClassicsProvider store={memoryClassicsStore().store}>
          <ClassicsHome onOpenTheme={jest.fn()} onOpenQuiz={jest.fn()} />
        </ClassicsProvider>
      </LanguageProvider>,
    );
    await act(async () => {});

    expect(screen.getByText(`0 von ${THEMES.length * 4} Sternen`)).toBeOnTheScreen();
    expect(screen.getByText('Errate die Sinfonie')).toBeOnTheScreen();
    expect(screen.getAllByText(/^Sammle 12 Sterne in /u).length).toBeGreaterThan(0);
  });
});
