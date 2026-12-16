import { documentFile } from './documentFile';

/** Where the draft is read and written; the app uses a file, tests a stand-in. */
export type DraftStore = {
  /** The saved code, or undefined when nothing has been saved yet. */
  readonly load: () => Promise<string | undefined>;
  readonly save: (code: string) => Promise<void>;
  /** Forgets the saved song. */
  readonly discard: () => Promise<void>;
};

/** The song being worked on, kept as its C# code in the app's own documents. */
const draftFile = documentFile('song.cs');

export const fileDraftStore: DraftStore = {
  load: draftFile.read,
  save: draftFile.write,
  discard: draftFile.remove,
};
