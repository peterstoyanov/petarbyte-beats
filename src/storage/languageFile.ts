import { isLocale, type Locale } from '@/domain/i18n/locales';

import { documentFile } from './documentFile';

/** The language picked: one of the app's, or the phone's own, whatever that is at the time. */
export type LanguageChoice = Locale | 'phone';

/** Where the language picked is read and written; the app uses a file, tests a stand-in. */
export type LanguageStore = {
  /** The language picked, or the phone's when none has been or what was saved is not one. */
  readonly load: () => Promise<LanguageChoice>;
  readonly save: (choice: LanguageChoice) => Promise<void>;
};

const languageFile = documentFile('language.txt');

export const fileLanguageStore: LanguageStore = {
  load: async () => {
    const saved = (await languageFile.read())?.trim();
    return saved !== undefined && isLocale(saved) ? saved : 'phone';
  },
  save: (choice) => languageFile.write(choice),
};
