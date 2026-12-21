import { documentFile, parseJson } from './documentFile';

/** Where the bests of Play along are kept; the app uses a file, tests a stand-in. */
export type PlayAlongStore = {
  /** What the file holds, read as JSON, or undefined when there is no file or it does not read. */
  readonly load: () => Promise<unknown>;
  readonly save: (bests: unknown) => Promise<void>;
};

const playAlongFile = documentFile('play-along.json');

export const filePlayAlongStore: PlayAlongStore = {
  load: async () => {
    const text = await playAlongFile.read();
    return text === undefined ? undefined : parseJson(text);
  },
  save: (bests) => playAlongFile.write(JSON.stringify(bests)),
};
