import { afterEach, describe, expect, it, jest } from '@jest/globals';

import { heard, NO_TASTE, withLike } from '@/domain/beatmaker/beatTaste';
import { planBeat } from '@/domain/beatmaker/makeBeat';
import { fileBeatTasteStore } from '@/storage/beatTasteFile';
import { documentFile } from '@/storage/documentFile';

import { clearDocuments } from '../support/memoryDocuments';

jest.mock('expo-file-system', () => jest.requireActual('../support/memoryDocuments'));

afterEach(clearDocuments);

describe('fileBeatTasteStore', () => {
  it('has no taste until one is saved, then reads it back', async () => {
    await expect(fileBeatTasteStore.load()).resolves.toEqual(NO_TASTE);
    const taste = heard(
      withLike(NO_TASTE, { style: 'house', seed: 2 }, true),
      planBeat({ style: 'house', seed: 2 }),
    );
    await fileBeatTasteStore.save(taste);
    await expect(fileBeatTasteStore.load()).resolves.toEqual(taste);
  });

  it('counts a file that does not read for no taste', async () => {
    await documentFile('beat-taste.json').write('{ not json');
    await expect(fileBeatTasteStore.load()).resolves.toEqual(NO_TASTE);
  });

  it('forgets the taste', async () => {
    await fileBeatTasteStore.save(withLike(NO_TASTE, { style: 'house', seed: 2 }, true));
    await fileBeatTasteStore.remove();
    await expect(fileBeatTasteStore.load()).resolves.toEqual(NO_TASTE);
  });
});
