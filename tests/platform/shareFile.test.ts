import { describe, expect, it, jest } from '@jest/globals';
import { isAvailableAsync, shareAsync } from 'expo-sharing';

import {
  cacheUri,
  shareFile,
  shareSavedFile,
  SharingUnavailableError,
  writeToCache,
} from '@/platform/shareFile';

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

describe('a file written first', () => {
  it('is written to the cache, and found there by its name', async () => {
    await expect(writeToCache('beat.wav', FILE.bytes)).resolves.toBe('file:///cache/beat.wav');
    expect(cacheUri('beat.mp4')).toBe('file:///cache/beat.mp4');
  });

  it('is shared from where it is', async () => {
    await shareSavedFile({
      uri: 'file:///cache/beat.mp4',
      mimeType: 'video/mp4',
      uti: 'public.mpeg-4',
      title: 'Share',
    });
    expect(shareAsync).toHaveBeenLastCalledWith('file:///cache/beat.mp4', {
      mimeType: 'video/mp4',
      UTI: 'public.mpeg-4',
      dialogTitle: 'Share',
    });
  });

  it('is not shared where the device has no way to share a file', async () => {
    jest.mocked(isAvailableAsync).mockResolvedValueOnce(false);
    await expect(
      shareSavedFile({
        uri: 'file:///cache/beat.mp4',
        mimeType: 'video/mp4',
        uti: 'public.mpeg-4',
        title: 'Share',
      }),
    ).rejects.toBeInstanceOf(SharingUnavailableError);
  });
});
