import { File, Paths } from 'expo-file-system';

import { isThemeId, type ThemeId } from '@/domain/look/themeIds';

/** The theme picked, kept by its id in the app's own documents, as the web keeps it. */
const THEME_FILE_NAME = 'theme.txt';

/** Where the theme picked is read and written; the app uses a file, tests a stand-in. */
export type ThemeStore = {
  /** The theme picked, or undefined when none has been, or what was saved is not a theme. */
  readonly load: () => Promise<ThemeId | undefined>;
  readonly save: (id: ThemeId) => Promise<void>;
};

export const fileThemeStore: ThemeStore = {
  load: async () => {
    const file = themeFile();
    if (!file.exists) return undefined;
    const saved = (await file.text()).trim();
    return isThemeId(saved) ? saved : undefined;
  },
  save: async (id) => {
    const file = themeFile();
    if (!file.exists) file.create();
    await file.write(id);
  },
};

const themeFile = (): File => new File(Paths.document, THEME_FILE_NAME);
