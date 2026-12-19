import { afterEach, describe, expect, it, jest } from '@jest/globals';

import { fileLanguageStore } from '@/storage/languageFile';

import { clearDocuments, documents } from '../support/memoryDocuments';

jest.mock('expo-file-system', () => jest.requireActual('../support/memoryDocuments'));

afterEach(clearDocuments);

describe('fileLanguageStore', () => {
  it('follows the phone until a language is picked, then reads it back', async () => {
    await expect(fileLanguageStore.load()).resolves.toBe('phone');
    await fileLanguageStore.save('bg');
    await expect(fileLanguageStore.load()).resolves.toBe('bg');
    await fileLanguageStore.save('phone');
    await expect(fileLanguageStore.load()).resolves.toBe('phone');
  });

  it('reads a language it does not speak as the phone’s', async () => {
    documents.set('documents/language.txt', 'fr');
    await expect(fileLanguageStore.load()).resolves.toBe('phone');
  });
});
