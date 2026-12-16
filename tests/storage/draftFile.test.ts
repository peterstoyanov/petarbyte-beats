import { afterEach, describe, expect, it, jest } from '@jest/globals';

import { fileDraftStore } from '@/storage/draftFile';

import { clearDocuments, documents } from '../support/memoryDocuments';

jest.mock('expo-file-system', () => jest.requireActual('../support/memoryDocuments'));

afterEach(clearDocuments);

describe('fileDraftStore', () => {
  it('has nothing until a song is saved', async () => {
    await expect(fileDraftStore.load()).resolves.toBeUndefined();
  });

  it('keeps the song in a file in the documents, and replaces it on the next save', async () => {
    await fileDraftStore.save('var song = new Song();');
    await fileDraftStore.save('var song = new Song(bpm: 90);');
    await expect(fileDraftStore.load()).resolves.toBe('var song = new Song(bpm: 90);');
    expect([...documents.keys()]).toEqual(['documents/song.cs']);
  });

  it('forgets a discarded song, and discards nothing twice', async () => {
    await fileDraftStore.save('var song = new Song();');
    await fileDraftStore.discard();
    await fileDraftStore.discard();
    await expect(fileDraftStore.load()).resolves.toBeUndefined();
  });
});
