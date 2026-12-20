import { describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';

import { PlayerProvider } from '@/audio/player/PlayerProvider';
import { BeatGrid } from '@/features/beatmaker/BeatGrid';
import { RootError } from '@/features/errors/RootError';
import { LanguageProvider } from '@/features/language/LanguageProvider';
import { SongList } from '@/features/songs/SongList';
import type { LanguageChoice } from '@/storage/languageFile';

jest.mock('expo-splash-screen', () => ({ hide: jest.fn() }));

const inLanguage = (choice: LanguageChoice) => ({
  load: async () => choice,
  save: async () => {},
});

const renderIn = async (choice: LanguageChoice, element: ReactElement) => {
  await render(<LanguageProvider store={inLanguage(choice)}>{element}</LanguageProvider>);
  await act(async () => {});
};

describe('making a beat in other languages', () => {
  it('shelves the songs in Bulgarian and calls the classics by their Bulgarian names', async () => {
    await renderIn(
      'bg',
      <PlayerProvider>
        <SongList onOpen={jest.fn()} onMakeWithMySounds={jest.fn()} />
      </PlayerProvider>,
    );
    expect(screen.getByText('Песни (около 1:30, звучат и по радиото)')).toBeOnTheScreen();

    await fireEvent.press(screen.getByText('Класика'));
    expect(screen.getByText('Класическо пиано (обществено достояние)')).toBeOnTheScreen();
    expect(screen.getByText('За Елиза')).toBeOnTheScreen();
  });

  it('names the rows of a beat in Spanish, and counts its hits', async () => {
    const steps = { low: [2, 0, 0, 0], snap: [0, 0, 1, 0], tick: [1, 1, 1, 1] } as const;
    await renderIn('es', <BeatGrid steps={steps} />);
    expect(screen.getByText('CHASQUIDO')).toBeOnTheScreen();
    expect(
      screen.getByLabelText('El ritmo: Grave 1 golpe, Chasquido 1 golpe, Tic 4 golpes'),
    ).toBeOnTheScreen();
  });

  it('says in German that something went wrong, and keeps the failure as it was thrown', async () => {
    await renderIn(
      'de',
      <RootError error={new Error('Line 2 is broken.')} retry={jest.fn(async () => {})} />,
    );
    expect(screen.getByText('Etwas ist schiefgelaufen')).toBeOnTheScreen();
    expect(screen.getByText('Line 2 is broken.')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Erneut versuchen' })).toBeOnTheScreen();
  });
});
