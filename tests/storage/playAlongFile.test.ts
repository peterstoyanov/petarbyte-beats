import { afterEach, describe, expect, it, jest } from '@jest/globals';

import { filePlayAlongStore } from '@/storage/playAlongFile';

import { clearDocuments } from '../support/memoryDocuments';

jest.mock('expo-file-system', () => jest.requireActual('../support/memoryDocuments'));

afterEach(clearDocuments);

describe('filePlayAlongStore', () => {
  it('has no bests until some are saved, then reads them back', async () => {
    await expect(filePlayAlongStore.load()).resolves.toBeUndefined();
    await filePlayAlongStore.save({ 'mozart-40-finale': { stars: 3, accuracy: 0.97 } });
    await expect(filePlayAlongStore.load()).resolves.toEqual({
      'mozart-40-finale': { stars: 3, accuracy: 0.97 },
    });
  });
});
