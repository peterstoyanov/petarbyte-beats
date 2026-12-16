import { afterEach, describe, expect, it, jest } from '@jest/globals';

import { fileThemeStore } from '@/storage/themeFile';

import { clearDocuments, documents } from '../support/memoryDocuments';

jest.mock('expo-file-system', () => jest.requireActual('../support/memoryDocuments'));

afterEach(clearDocuments);

describe('fileThemeStore', () => {
  it('has no theme until one is picked, then reads it back', async () => {
    await expect(fileThemeStore.load()).resolves.toBeUndefined();
    await fileThemeStore.save('synth');
    await expect(fileThemeStore.load()).resolves.toBe('synth');
  });

  it('reads a saved theme it does not know as none', async () => {
    documents.set('documents/theme.txt', 'vaporwave');
    await expect(fileThemeStore.load()).resolves.toBeUndefined();
  });
});
