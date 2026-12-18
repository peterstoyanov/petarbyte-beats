/**
 * A file read a piece at a time. A SoundFont can be hundreds of megabytes, nearly all of it
 * recordings, so only the parts asked for are read: its list of instruments, then the recordings
 * of the one picked.
 */
export type ByteSource = {
  readonly size: number;
  /** The bytes from offset on, fewer than length only at the end of the file. */
  readonly read: (offset: number, length: number) => Promise<Uint8Array>;
};

/** Bytes already in memory, as a source. */
export const memorySource = (bytes: Uint8Array): ByteSource => ({
  size: bytes.length,
  read: (offset, length) => Promise.resolve(bytes.subarray(offset, offset + length)),
});
