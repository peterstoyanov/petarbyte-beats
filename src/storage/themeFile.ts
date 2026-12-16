import { isThemeId, type ThemeId } from '@/domain/look/themeIds';

import { documentFile } from './documentFile';

/** Where the theme picked is read and written; the app uses a file, tests a stand-in. */
export type ThemeStore = {
  /** The theme picked, or undefined when none has been, or what was saved is not a theme. */
  readonly load: () => Promise<ThemeId | undefined>;
  readonly save: (id: ThemeId) => Promise<void>;
};

/** The theme picked, kept by its id in the app's own documents, as the web keeps it. */
const themeFile = documentFile('theme.txt');

export const fileThemeStore: ThemeStore = {
  load: async () => {
    const saved = (await themeFile.read())?.trim();
    return saved !== undefined && isThemeId(saved) ? saved : undefined;
  },
  save: (id) => themeFile.write(id),
};
