import { afterEach, describe, expect, it, jest } from '@jest/globals';

import { fileLessonsStore, lessonsDoneIn } from '@/storage/lessonsFile';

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

describe('fileLessonsStore', () => {
  it('has no lessons done until some are saved, then reads them back', async () => {
    await expect(fileLessonsStore.load()).resolves.toEqual([]);
    await fileLessonsStore.save([0, 3]);
    await expect(fileLessonsStore.load()).resolves.toEqual([0, 3]);
  });
});

describe('lessonsDoneIn', () => {
  it('keeps only the lesson numbers of a saved list', () => {
    expect(lessonsDoneIn('[0, 2, -1, 1.5, "3", null]')).toEqual([0, 2]);
  });

  it('counts a file that is not a list, or does not read, for none', () => {
    expect(lessonsDoneIn('{"done": [1]}')).toEqual([]);
    expect(lessonsDoneIn('[0, 1')).toEqual([]);
  });
});
