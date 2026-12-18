import { afterEach, describe, expect, it, jest } from '@jest/globals';

import { pickFile } from '@/platform/pickFile';

import { clearDocuments, documents, picker } from '../support/memoryDocuments';

jest.mock('expo-file-system', () => jest.requireActual('../support/memoryDocuments'));

afterEach(clearDocuments);

describe('pickFile', () => {
  it('gives nothing when the person cancels', async () => {
    await expect(pickFile()).resolves.toBeUndefined();
  });

  it('copies the file picked to the cache, keeping its name and extension', async () => {
    documents.set('inbox/Warm Strings.sf2', Uint8Array.from([1, 2, 3, 4, 5, 6]));
    picker.next = 'inbox/Warm Strings.sf2';
    const picked = await pickFile();
    expect(picked?.name).toBe('Warm Strings.sf2');
    expect(picked?.size).toBe(6);
    expect(picked?.uri).toMatch(/^file:\/\/\/cache\/picked-\d+\.sf2$/);
  });

  it('reads pieces in turn, each from where it was asked for', async () => {
    documents.set('inbox/loop.wav', Uint8Array.from([10, 11, 12, 13, 14, 15]));
    picker.next = 'inbox/loop.wav';
    const picked = await pickFile();
    if (picked === undefined) throw new Error('A file is picked.');
    const [end, start] = await Promise.all([picked.read(4, 10), picked.read(0, 2)]);
    expect(Array.from(end)).toEqual([14, 15]);
    expect(Array.from(start)).toEqual([10, 11]);
  });

  it('removes the copy once it is discarded', async () => {
    documents.set('inbox/loop', Uint8Array.from([1, 2]));
    picker.next = 'inbox/loop';
    const picked = await pickFile();
    await picked?.read(0, 1);
    picked?.discard();
    expect([...documents.keys()]).toEqual(['inbox/loop']);
  });
});
