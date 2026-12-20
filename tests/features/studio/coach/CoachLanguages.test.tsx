import { describe, expect, it, jest } from '@jest/globals';
import { act, render, renderHook, screen } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import type { CoachCommand } from '@/domain/coach/coachCommands';
import { LOCALES } from '@/domain/i18n/locales';
import { LanguageProvider } from '@/features/language/LanguageProvider';
import { COACH_MESSAGES } from '@/features/studio/coach/coachMessages';
import { LessonList } from '@/features/studio/coach/LessonList';
import { useCoachChat } from '@/features/studio/coach/useCoachChat';
import type { LanguageChoice } from '@/storage/languageFile';

import { songFrom } from '../../../domain/editing/songFrom';
import { everyPhrase } from '../../../support/everyPhrase';

const SONG = songFrom('var song = new Song(bpm: 100, key: "A minor");');
const CONTEXT = { song: SONG, pattern: SONG.patterns[0] };

const inLanguage = (choice: LanguageChoice) => ({
  load: async () => choice,
  save: async () => {},
});

const wrapperIn = (choice: LanguageChoice) => {
  const InLanguage = ({ children }: { readonly children: ReactNode }) => (
    <LanguageProvider store={inLanguage(choice)}>{children}</LanguageProvider>
  );
  return InLanguage;
};

describe('the coach in other languages', () => {
  it('says every phrase of the coach in every language, as many as English has', () => {
    const english = everyPhrase(COACH_MESSAGES.en);
    for (const locale of LOCALES) {
      const phrases = everyPhrase(COACH_MESSAGES[locale]);
      expect(phrases.map(({ path }) => path)).toEqual(english.map(({ path }) => path));
      for (const { text } of phrases) expect(text.trim()).not.toBe('');
    }
  });

  it('greets, answers and explains a line in Bulgarian', async () => {
    const run = jest.fn<(command: CoachCommand) => void>();
    const { result } = await renderHook(
      () => useCoachChat({ context: CONTEXT, songs: [], run, hasCode: true }),
      { wrapper: wrapperIn('bg') },
    );
    await act(async () => {});
    await act(() => result.current.greet());
    expect(result.current.messages[0]?.title).toBe('Здрасти, аз съм коучът.');
    expect(result.current.askHint).toBe('Питай за ритъма или кода');

    await act(() => result.current.ask('Какво е тоналност?'));
    const answer = result.current.messages.at(-1);
    expect(answer?.title).toBe('Тоналности и гами');
    expect(answer?.text.join(' ')).toContain('ла минор');

    await act(() => result.current.explain('// a note', 3));
    expect(result.current.messages.at(-1)?.title).toBe('Ред 3');
  });

  it('offers questions in the language that it answers in the language', async () => {
    const { result } = await renderHook(
      () => useCoachChat({ context: CONTEXT, songs: [], run: jest.fn(), hasCode: true }),
      { wrapper: wrapperIn('es') },
    );
    await act(async () => {});
    for (const { question } of COACH_MESSAGES.es.starters.music) {
      await act(() => result.current.ask(question));
      expect(result.current.messages.at(-1)?.title).not.toBeUndefined();
    }
  });

  it('lists the lessons in German', async () => {
    await render(
      <LanguageProvider store={inLanguage('de')}>
        <LessonList done={new Set([0])} onStart={jest.fn()} />
      </LanguageProvider>,
    );
    await act(async () => {});
    expect(screen.getByText('1 von 9 geschafft')).toBeOnTheScreen();
    expect(screen.getByText('Der Puls')).toBeOnTheScreen();
    expect(screen.getByText('Musik: die Kick und der Schlag. Code: ein String.')).toBeOnTheScreen();
  });
});
