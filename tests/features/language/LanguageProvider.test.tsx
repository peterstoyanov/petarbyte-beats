import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import type { FC, PropsWithChildren } from 'react';

import { LANGUAGE_MESSAGES } from '@/features/language/languageMessages';
import { LanguageProvider, useLanguage, useMessages } from '@/features/language/LanguageProvider';
import { reportProblem } from '@/platform/reportProblem';
import type { LanguageChoice, LanguageStore } from '@/storage/languageFile';

let mockDeviceLanguages: readonly string[] = ['de-AT', 'en-US'];

jest.mock('@/platform/deviceLanguages', () => ({
  useDeviceLanguages: () => mockDeviceLanguages,
}));
jest.mock('@/platform/reportProblem', () => ({ reportProblem: jest.fn() }));

/** A store holding one choice, and every choice saved to it. */
const memoryStore = (choice: LanguageChoice) => {
  const saved: LanguageChoice[] = [];
  const store: LanguageStore = {
    load: async () => choice,
    save: async (next) => {
      saved.push(next);
    },
  };
  return { store, saved };
};

const renderLanguage = async (store: LanguageStore) => {
  const Wrapper: FC<PropsWithChildren> = ({ children }) => (
    <LanguageProvider store={store}>{children}</LanguageProvider>
  );
  return renderHook(() => useLanguage(), { wrapper: Wrapper });
};

beforeEach(() => {
  mockDeviceLanguages = ['de-AT', 'en-US'];
  jest.mocked(reportProblem).mockClear();
});

describe('LanguageProvider', () => {
  it('speaks the phone’s language until another is picked, and saves the one picked', async () => {
    const { store, saved } = memoryStore('phone');
    const { result } = await renderLanguage(store);
    await act(async () => {});
    expect(result.current).toMatchObject({
      locale: 'de',
      choice: 'phone',
      phoneLocale: 'de',
      isRead: true,
    });

    await act(() => result.current.choose('bg'));
    expect(result.current).toMatchObject({ locale: 'bg', choice: 'bg', phoneLocale: 'de' });
    expect(saved).toEqual(['bg']);
  });

  it('reads the language picked before', async () => {
    const { result } = await renderLanguage(memoryStore('es').store);
    await act(async () => {});
    expect(result.current).toMatchObject({ locale: 'es', choice: 'es' });
  });

  it('speaks English on a phone set to languages it does not speak', async () => {
    mockDeviceLanguages = ['fr-FR', 'ja-JP'];
    const { result } = await renderLanguage(memoryStore('phone').store);
    await act(async () => {});
    expect(result.current.locale).toBe('en');
  });

  it('keeps a language picked while the saved one is still read', async () => {
    let finishLoading: (choice: LanguageChoice) => void = () => {};
    const store: LanguageStore = {
      load: () =>
        new Promise((resolve) => {
          finishLoading = resolve;
        }),
      save: async () => {},
    };
    const { result } = await renderLanguage(store);
    expect(result.current.isRead).toBe(false);

    await act(() => result.current.choose('bg'));
    await act(async () => finishLoading('es'));
    expect(result.current).toMatchObject({ locale: 'bg', isRead: true });
  });

  it('reports a language that cannot be read or saved, and goes on with the phone’s', async () => {
    const store: LanguageStore = {
      load: () => Promise.reject(new Error('unreadable')),
      save: () => Promise.reject(new Error('disk full')),
    };
    const { result } = await renderLanguage(store);
    await act(async () => {});
    expect(result.current).toMatchObject({ locale: 'de', isRead: true });

    await act(async () => result.current.choose('en'));
    expect(result.current.locale).toBe('en');
    expect(jest.mocked(reportProblem).mock.calls.map(([message]) => message)).toEqual([
      'The language picked could not be read.',
      'The language picked could not be saved.',
    ]);
  });

  it('gives a catalog’s words in the language shown', async () => {
    const Wrapper: FC<PropsWithChildren> = ({ children }) => (
      <LanguageProvider store={memoryStore('bg').store}>{children}</LanguageProvider>
    );
    const { result } = await renderHook(() => useMessages(LANGUAGE_MESSAGES), { wrapper: Wrapper });
    await act(async () => {});
    expect(result.current.title).toBe('ЕЗИК');
  });
});
