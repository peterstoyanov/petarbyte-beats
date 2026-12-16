import { NO_TASTE, tasteFrom, type BeatTaste } from '@/domain/beatmaker/beatTaste';

import { documentFile, parseJson } from './documentFile';

/** Where the taste in beats is read and written; the app uses a file, tests a stand-in. */
export type BeatTasteStore = {
  readonly load: () => Promise<BeatTaste>;
  readonly save: (taste: BeatTaste) => Promise<void>;
  /** Forgets the taste, as when the person asks to. */
  readonly remove: () => Promise<void>;
};

/** The beats liked, skipped and heard of late, kept in the app's own documents. */
const tasteFile = documentFile('beat-taste.json');

export const fileBeatTasteStore: BeatTasteStore = {
  load: async () => {
    const text = await tasteFile.read();
    return text === undefined ? NO_TASTE : tasteFrom(parseJson(text));
  },
  save: (taste) => tasteFile.write(JSON.stringify(taste)),
  remove: () => tasteFile.remove(),
};
