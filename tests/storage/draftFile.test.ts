import { afterEach, describe, expect, it, jest } from '@jest/globals';

import { fileDraftStore } from '@/storage/draftFile';

/** The app's documents, in memory: one file name to its text. Jest allows only names starting
 * with "mock" inside a mock factory. */
const mockFiles = new Map<string, string>();

jest.mock('expo-file-system', () => ({
  Paths: { document: 'documents' },
  File: class {
    private readonly path: string;
    constructor(directory: string, name: string) {
      this.path = `${directory}/${name}`;
    }
    get exists() {
      return mockFiles.has(this.path);
    }
    create() {
      mockFiles.set(this.path, '');
    }
    async text() {
      return mockFiles.get(this.path) ?? '';
    }
    async write(content: string) {
      mockFiles.set(this.path, content);
    }
    delete() {
      mockFiles.delete(this.path);
    }
  },
}));

afterEach(() => {
  mockFiles.clear();
});

describe('fileDraftStore', () => {
  it('has nothing until a song is saved', async () => {
    await expect(fileDraftStore.load()).resolves.toBeUndefined();
  });

  it('keeps the song in a file in the documents, and replaces it on the next save', async () => {
    await fileDraftStore.save('var song = new Song();');
    await fileDraftStore.save('var song = new Song(bpm: 90);');
    await expect(fileDraftStore.load()).resolves.toBe('var song = new Song(bpm: 90);');
    expect([...mockFiles.keys()]).toEqual(['documents/song.cs']);
  });

  it('forgets a discarded song, and discards nothing twice', async () => {
    await fileDraftStore.save('var song = new Song();');
    await fileDraftStore.discard();
    await fileDraftStore.discard();
    await expect(fileDraftStore.load()).resolves.toBeUndefined();
  });
});
