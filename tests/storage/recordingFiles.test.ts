import { afterEach, describe, expect, it, jest } from '@jest/globals';

import { requireRecordingName } from '@/domain/song/ids';
import { fileRecordingStore } from '@/storage/recordingFiles';

import { clearDocuments, documents } from '../support/memoryDocuments';

jest.mock('expo-file-system', () => jest.requireActual('../support/memoryDocuments'));

afterEach(clearDocuments);

const LOW = requireRecordingName('low-1');
const TAKE = { samples: new Float32Array([0, 0.5, -0.5, 0]), sampleRate: 48000 };

describe('fileRecordingStore', () => {
  it('has no recordings until one is saved', async () => {
    await expect(fileRecordingStore.names()).resolves.toEqual(new Set());
  });

  it('keeps each recording as a WAV file named after it', async () => {
    await fileRecordingStore.save(LOW, TAKE);
    const bytes = documents.get('documents/recordings/low-1.wav');
    if (!(bytes instanceof Uint8Array)) throw new Error('The recording is saved as bytes.');
    expect(new TextDecoder().decode(bytes.subarray(0, 4))).toBe('RIFF');
    await expect(fileRecordingStore.names()).resolves.toEqual(new Set(['low-1']));
    expect(fileRecordingStore.uriOf(LOW)).toBe('file:///documents/recordings/low-1.wav');
  });

  it('lists only whole recordings, not a save cut short or another file', async () => {
    await fileRecordingStore.save(LOW, TAKE);
    documents.set('documents/recordings/snap-1.wav.next', 'half');
    documents.set('documents/recordings/notes.txt', 'text');
    await expect(fileRecordingStore.names()).resolves.toEqual(new Set(['low-1']));
  });

  it('forgets one recording and keeps the rest', async () => {
    const snap = requireRecordingName('snap-1');
    await fileRecordingStore.save(LOW, TAKE);
    await fileRecordingStore.save(snap, TAKE);
    await fileRecordingStore.remove(LOW);
    await expect(fileRecordingStore.names()).resolves.toEqual(new Set(['snap-1']));
  });

  it('forgets every recording', async () => {
    await fileRecordingStore.save(LOW, TAKE);
    await fileRecordingStore.removeAll();
    await fileRecordingStore.removeAll();
    await expect(fileRecordingStore.names()).resolves.toEqual(new Set());
    expect(documents.size).toBe(0);
  });
});
