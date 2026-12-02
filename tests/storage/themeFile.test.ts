import { afterEach, describe, expect, it, jest } from '@jest/globals';

import { fileThemeStore } from '@/storage/themeFile';

/** The app's documents, in memory: one file name to its text. */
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
  },
}));

afterEach(() => {
  mockFiles.clear();
});

describe('fileThemeStore', () => {
  it('has no theme until one is picked, then reads it back', async () => {
    await expect(fileThemeStore.load()).resolves.toBeUndefined();
    await fileThemeStore.save('synth');
    await expect(fileThemeStore.load()).resolves.toBe('synth');
  });

  it('reads a saved theme it does not know as none', async () => {
    mockFiles.set('documents/theme.txt', 'vaporwave');
    await expect(fileThemeStore.load()).resolves.toBeUndefined();
  });
});
