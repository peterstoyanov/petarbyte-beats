import { File, FileMode, Paths, type FileHandle } from 'expo-file-system';

/** A file the person picked, copied where the app may read it a piece at a time. */
export type PickedFile = {
  /** Its name as the person knows it, as "Warm Strings.sf2". */
  readonly name: string;
  /** Where the copy is, for what reads it natively, as the sound engine does. */
  readonly uri: string;
  readonly size: number;
  /** The bytes from offset on, fewer than length only at the end of the file. */
  readonly read: (offset: number, length: number) => Promise<Uint8Array>;
  /** Removes the copy, once the app has kept what it needs. */
  readonly discard: () => void;
};

/**
 * Opens the system's file picker for one file: from Files, iCloud Drive, Google Drive or another
 * app that offers its files. Any file can be picked, since a SoundFont has no type the system
 * knows; what it holds is checked after. Undefined when the person cancels.
 */
export const pickFile = async (): Promise<PickedFile | undefined> => {
  const picked = await File.pickFileAsync({ mimeTypes: ['*/*'] });
  if (picked.canceled) return undefined;
  // Android hands over a content address that only some readers take, so the app reads a copy.
  const copy = new File(Paths.cache, `picked-${Date.now()}${extensionOf(picked.result.name)}`);
  await picked.result.copy(copy);
  return openPicked(picked.result.name, copy);
};

const openPicked = (name: string, copy: File): PickedFile => {
  let handle: FileHandle | undefined;
  let lastRead: Promise<unknown> = Promise.resolve();
  return {
    name,
    uri: copy.uri,
    size: copy.size,
    // Reads move one handle's place in the file, so they take turns.
    read: (offset, length) => {
      const read = lastRead.then(() => {
        handle ??= copy.open(FileMode.ReadOnly);
        handle.offset = offset;
        return handle.readBytes(length);
      });
      lastRead = read.catch(() => undefined);
      return read;
    },
    discard: () => {
      handle?.close();
      handle = undefined;
      if (copy.exists) copy.delete();
    },
  };
};

/** The file's extension, kept so the sound decoders know what the copy holds. */
const extensionOf = (name: string): string => /\.[a-z0-9]{1,5}$/i.exec(name)?.[0] ?? '';
