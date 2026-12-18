import { documentFile, parseJson } from './documentFile';

/** Where the stars earned in Learn the classics are kept; the app uses a file, tests a stand-in. */
export type ClassicsStore = {
  /** What the file holds, read as JSON, or undefined when there is no file or it does not read. */
  readonly load: () => Promise<unknown>;
  readonly save: (progress: unknown) => Promise<void>;
};

const classicsFile = documentFile('classics.json');

export const fileClassicsStore: ClassicsStore = {
  load: async () => {
    const text = await classicsFile.read();
    return text === undefined ? undefined : parseJson(text);
  },
  save: (progress) => classicsFile.write(JSON.stringify(progress)),
};
