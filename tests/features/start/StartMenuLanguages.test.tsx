import { describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { LanguageProvider } from '@/features/language/LanguageProvider';
import { StartMenu } from '@/features/start/StartMenu';
import type { LanguageStore } from '@/storage/languageFile';

jest.mock('@/platform/deviceLanguages', () => ({ useDeviceLanguages: () => ['bg-BG'] }));

const store: LanguageStore = { load: async () => 'phone', save: async () => {} };

describe('the start menu in the phone’s language', () => {
  it('speaks Bulgarian on a phone set to Bulgarian, and offers to change the language', async () => {
    const onChangeLanguage = jest.fn();
    await render(
      <LanguageProvider store={store}>
        <StartMenu
          path="music-and-code"
          hasDraft={false}
          onContinue={jest.fn()}
          onRecord={jest.fn()}
          onNewBeat={jest.fn()}
          onPlay={jest.fn()}
          onOpenSongs={jest.fn()}
          onLearn={jest.fn()}
          onOpenClassics={jest.fn()}
          onOpenTour={jest.fn()}
          onOpenManifesto={jest.fn()}
          onChangePath={jest.fn()}
          onChangeLook={jest.fn()}
          onChangeLanguage={onChangeLanguage}
          onOpenAbout={jest.fn()}
        />
      </LanguageProvider>,
    );
    await act(async () => {});

    expect(screen.getByText('Направи бийт.\nПрочети го като код.')).toBeOnTheScreen();
    expect(screen.queryByText('Make a beat.\nRead it as code.')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Промени езика' }));
    expect(onChangeLanguage).toHaveBeenCalledTimes(1);
  });
});
