import { describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { LanguageProvider } from '@/features/language/LanguageProvider';
import { LanguageSheet } from '@/features/language/LanguageSheet';
import type { LanguageChoice, LanguageStore } from '@/storage/languageFile';

jest.mock('@/platform/deviceLanguages', () => ({ useDeviceLanguages: () => ['es-ES'] }));

const openSheet = async () => {
  const saved: LanguageChoice[] = [];
  const store: LanguageStore = {
    load: async () => 'phone',
    save: async (choice) => {
      saved.push(choice);
    },
  };
  const onClose = jest.fn();
  await render(
    <LanguageProvider store={store}>
      <LanguageSheet isVisible onClose={onClose} />
    </LanguageProvider>,
  );
  await act(async () => {});
  return { saved, onClose };
};

describe('LanguageSheet', () => {
  it('names the phone’s language, and speaks a language the moment it is picked', async () => {
    const { saved } = await openSheet();
    expect(screen.getByRole('header', { name: 'IDIOMA' })).toBeOnTheScreen();
    expect(screen.getByRole('radio', { name: 'Español', checked: false })).toBeOnTheScreen();
    expect(screen.getByText('Ahora Español')).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('radio', { name: 'Български' }));
    expect(screen.getByRole('header', { name: 'ЕЗИК' })).toBeOnTheScreen();
    expect(screen.getByRole('radio', { name: 'Български', checked: true })).toBeOnTheScreen();
    expect(saved).toEqual(['bg']);
  });

  it('closes in the language it speaks', async () => {
    const { onClose } = await openSheet();
    await fireEvent.press(screen.getByRole('button', { name: 'Cerrar los idiomas' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
