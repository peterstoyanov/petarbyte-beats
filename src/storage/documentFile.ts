import { Directory, File, Paths } from 'expo-file-system';

/** Text the next save writes in full before it takes the saved file's place. */
const NEXT_VERSION_SUFFIX = '.next';

/** A file in the app's own documents, or a folder of them, which the system backs up and keeps. */
export type DocumentFile = {
  /** The saved text, or undefined when nothing has been saved yet. */
  readonly read: () => Promise<string | undefined>;
  /** Replaces what is saved, text or bytes, all of it or none of it. */
  readonly write: (content: string | Uint8Array) => Promise<void>;
  /** Forgets what is saved. */
  readonly remove: () => Promise<void>;
  /** Where the file is, for what reads it natively, as the sound engine does. */
  readonly uri: () => string;
};

/**
 * The file with this name in the app's documents. The system may end the app at any moment, so a
 * save never writes over the saved file: it writes the new text next to it and then moves it into
 * place. A save cut short leaves the last one whole, and saves run one at a time, in order, so two
 * saves made close together cannot interleave.
 */
export const documentFile = (name: string, folder?: string): DocumentFile => {
  const inFolder = folder === undefined ? [] : [folder];
  const saved = () => new File(Paths.document, ...inFolder, name);
  const nextVersion = () => new File(Paths.document, ...inFolder, `${name}${NEXT_VERSION_SUFFIX}`);
  let lastChange: Promise<unknown> = Promise.resolve();

  /** Starts the change once the one before has ended, whether that one worked or not. */
  const inTurn = <T>(change: () => Promise<T>): Promise<T> => {
    const result = lastChange.then(change, change);
    lastChange = result.catch(() => undefined);
    return result;
  };

  return {
    read: () =>
      inTurn(async () => {
        const file = saved();
        if (file.exists) return file.text();
        // On iOS a move over a file first removes it, so a save cut short right there leaves only
        // the next version. It was written in full before the move began, so it is the save.
        const next = nextVersion();
        return next.exists ? next.text() : undefined;
      }),
    write: (content) =>
      inTurn(async () => {
        if (folder !== undefined) {
          new Directory(Paths.document, folder).create({ intermediates: true, idempotent: true });
        }
        const next = nextVersion();
        next.create({ overwrite: true });
        await next.write(content);
        await next.move(saved(), { overwrite: true });
      }),
    remove: () =>
      inTurn(async () => {
        for (const file of [saved(), nextVersion()]) {
          if (file.exists) file.delete();
        }
      }),
    uri: () => saved().uri,
  };
};

/** The value JSON text holds, or undefined when it is not JSON, as in a file someone edited. */
export const parseJson = (text: string): unknown => {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
};
