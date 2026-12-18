import { afterEach, describe, expect, it, jest } from '@jest/globals';

import { fileClassicsStore } from '@/storage/classicsFile';

import { clearDocuments } from '../support/memoryDocuments';

jest.mock('expo-file-system', () => jest.requireActual('../support/memoryDocuments'));

afterEach(clearDocuments);

describe('fileClassicsStore', () => {
  it('has no stars until some are saved, then reads them back', async () => {
    await expect(fileClassicsStore.load()).resolves.toBeUndefined();
    await fileClassicsStore.save({ 'mozart-40': ['listen', 'play'] });
    await expect(fileClassicsStore.load()).resolves.toEqual({ 'mozart-40': ['listen', 'play'] });
  });
});
