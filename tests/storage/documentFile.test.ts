import { afterEach, describe, expect, it, jest } from '@jest/globals';

import { documentFile, parseJson } from '@/storage/documentFile';

import { clearDocuments, documents, writesCutShort } from '../support/memoryDocuments';

jest.mock('expo-file-system', () => jest.requireActual('../support/memoryDocuments'));

afterEach(clearDocuments);

describe('documentFile', () => {
  it('reads nothing until something is written, then reads the last write', async () => {
    const file = documentFile('notes.txt');
    await expect(file.read()).resolves.toBeUndefined();
    await file.write('first');
    await file.write('second');
    await expect(file.read()).resolves.toBe('second');
    expect([...documents.keys()]).toEqual(['documents/notes.txt']);
  });

  it('keeps the last write whole when the next one is cut short', async () => {
    const file = documentFile('notes.txt');
    await file.write('kept in full');
    writesCutShort.add('documents/notes.txt.next');
    await expect(file.write('lost half way')).rejects.toThrow('cut short');
    await expect(file.read()).resolves.toBe('kept in full');
  });

  it('reads a write that was cut short while it moved into place', async () => {
    documents.set('documents/notes.txt.next', 'written in full');
    await expect(documentFile('notes.txt').read()).resolves.toBe('written in full');
  });

  it('writes in the order it was asked to, each write whole', async () => {
    const file = documentFile('notes.txt');
    await Promise.all([file.write('one'), file.write('two'), file.write('three')]);
    await expect(file.read()).resolves.toBe('three');
  });

  it('goes on writing after a write fails', async () => {
    const file = documentFile('notes.txt');
    writesCutShort.add('documents/notes.txt.next');
    const failed = file.write('lost');
    const next = file.write('kept');
    await expect(failed).rejects.toThrow('cut short');
    await next;
    await expect(file.read()).resolves.toBe('kept');
  });

  it('forgets what was written, the next version included, and removes nothing twice', async () => {
    const file = documentFile('notes.txt');
    await file.write('gone');
    documents.set('documents/notes.txt.next', 'gone too');
    await file.remove();
    await file.remove();
    await expect(file.read()).resolves.toBeUndefined();
    expect(documents.size).toBe(0);
  });
});

describe('documentFile in a folder', () => {
  it('makes the folder on the first write, and keeps bytes as they are', async () => {
    const file = documentFile('beat.wav', 'sounds');
    await file.write(new Uint8Array([1, 2, 3]));
    expect(documents.get('documents/sounds/beat.wav')).toEqual(new Uint8Array([1, 2, 3]));
    expect(file.uri()).toBe('file:///documents/sounds/beat.wav');
  });
});

describe('parseJson', () => {
  it('reads JSON', () => {
    expect(parseJson('{"a": [1, 2]}')).toEqual({ a: [1, 2] });
  });

  it('reads text that is not JSON as nothing', () => {
    expect(parseJson('{"a": [1')).toBeUndefined();
    expect(parseJson('')).toBeUndefined();
  });
});
