import { afterEach, describe, expect, it, jest } from '@jest/globals';

import { fileLessonsStore, lessonsDoneIn } from '@/storage/lessonsFile';

import { clearDocuments } from '../support/memoryDocuments';

jest.mock('expo-file-system', () => jest.requireActual('../support/memoryDocuments'));

afterEach(clearDocuments);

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
