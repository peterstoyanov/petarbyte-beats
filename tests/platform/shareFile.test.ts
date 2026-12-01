import { describe, expect, it, jest } from '@jest/globals';
import { isAvailableAsync, shareAsync } from 'expo-sharing';

import { shareFile, SharingUnavailableError } from '@/platform/shareFile';

const mockWritten = jest.fn();

jest.mock('expo-sharing', () => ({
  isAvailableAsync: jest.fn(() => Promise.resolve(true)),
  shareAsync: jest.fn(() => Promise.resolve()),
}));
jest.mock('expo-file-system', () => ({
  Paths: { cache: 'file:///cache' },
  File: class {
    readonly uri: string;
    readonly exists = false;
    constructor(directory: string, name: string) {
      this.uri = `${directory}/${name}`;
    }
    create() {}
    write(bytes: Uint8Array) {
      mockWritten(this.uri, bytes);
      return Promise.resolve();
    }
  },
}));

const FILE = {
  name: 'beat.mid',
  bytes: new Uint8Array([1, 2, 3]),
  mimeType: 'audio/midi',
  uti: 'public.midi-audio',
  title: 'Share',
};

describe('shareFile', () => {
  it('writes the file to the cache and opens the share sheet with it', async () => {
    await shareFile(FILE);
    expect(mockWritten).toHaveBeenCalledWith('file:///cache/beat.mid', FILE.bytes);
    expect(shareAsync).toHaveBeenCalledWith('file:///cache/beat.mid', {
      mimeType: 'audio/midi',
      UTI: 'public.midi-audio',
      dialogTitle: 'Share',
    });
  });

  it('says so when the device has no way to share a file', async () => {
    jest.mocked(isAvailableAsync).mockResolvedValueOnce(false);
    await expect(shareFile(FILE)).rejects.toBeInstanceOf(SharingUnavailableError);
  });
});
