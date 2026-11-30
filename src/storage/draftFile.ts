import { File, Paths } from 'expo-file-system';

/** The song being worked on, kept as its C# code in the app's own documents. */
const DRAFT_FILE_NAME = 'song.cs';

/** Where the draft is read and written; the app uses a file, tests a stand-in. */
export type DraftStore = {
  /** The saved code, or undefined when nothing has been saved yet. */
  readonly load: () => Promise<string | undefined>;
  readonly save: (code: string) => Promise<void>;
  /** Forgets the saved song. */
  readonly discard: () => Promise<void>;
};

/** The draft kept in a file in the app's documents, which the system backs up and keeps. */
export const fileDraftStore: DraftStore = {
  load: async () => {
    const file = draftFile();
    return file.exists ? file.text() : undefined;
  },
  save: async (code) => {
    const file = draftFile();
    if (!file.exists) file.create();
    await file.write(code);
  },
  discard: async () => {
    const file = draftFile();
    if (file.exists) file.delete();
  },
};

const draftFile = (): File => new File(Paths.document, DRAFT_FILE_NAME);
