import { File, Paths } from 'expo-file-system';
import { isAvailableAsync, shareAsync } from 'expo-sharing';

/** A file the app made, to hand to the system's share sheet. */
export type FileToShare = {
  readonly name: string;
  readonly bytes: Uint8Array;
  readonly mimeType: string;
  /** Apple's type identifier, which tells iOS what the file holds. */
  readonly uti: string;
  /** The share sheet's title on Android. */
  readonly title: string;
};

/** Thrown when the system offers no way to share a file, as in some emulators. */
export class SharingUnavailableError extends Error {
  constructor() {
    super('This device has no way to share a file.');
    this.name = 'SharingUnavailableError';
  }
}

/** A file already written, to hand to the system's share sheet. */
export type SavedFileToShare = Omit<FileToShare, 'name' | 'bytes'> & {
  readonly uri: string;
};

/**
 * Writes the file to the app's cache and opens the share sheet with it, so it can be saved to
 * Files, sent or opened in another app. The cache is the system's to clear, so nothing builds up.
 */
export const shareFile = async ({ name, bytes, ...sharing }: FileToShare): Promise<void> => {
  if (!(await isAvailableAsync())) throw new SharingUnavailableError();
  await shareSavedFile({ ...sharing, uri: await writeToCache(name, bytes) });
};

/** Opens the share sheet with a file already written, as a video the app encoded. */
export const shareSavedFile = async ({
  uri,
  mimeType,
  uti,
  title,
}: SavedFileToShare): Promise<void> => {
  if (!(await isAvailableAsync())) throw new SharingUnavailableError();
  await shareAsync(uri, { mimeType, UTI: uti, dialogTitle: title });
};

/** Writes a file to the app's cache, and gives where it is. */
export const writeToCache = async (name: string, bytes: Uint8Array): Promise<string> => {
  const file = new File(Paths.cache, name);
  if (!file.exists) file.create();
  await file.write(bytes);
  return file.uri;
};

/** Where a file of this name in the app's cache is, written yet or not. */
export const cacheUri = (name: string): string => new File(Paths.cache, name).uri;
