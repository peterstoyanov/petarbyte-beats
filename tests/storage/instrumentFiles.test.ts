import { afterEach, describe, expect, it, jest } from '@jest/globals';

import { requireRecordingName } from '@/domain/song/ids';
import { oneRecordingInstrument } from '@/domain/sounds/yourInstrument';
import { fileInstrumentStore } from '@/storage/instrumentFiles';

import { clearDocuments, documents, writesCutShort } from '../support/memoryDocuments';

jest.mock('expo-file-system', () => jest.requireActual('../support/memoryDocuments'));

afterEach(clearDocuments);

const STRINGS = requireRecordingName('warm-strings');
const INSTRUMENT = oneRecordingInstrument({ file: '0.wav', rootKey: 57, releaseSeconds: 0.5 });
const RECORDING = {
  file: '0.wav',
  take: () => Promise.resolve({ samples: new Float32Array([0, 0.5, -0.5, 0]), sampleRate: 44_100 }),
};

describe('fileInstrumentStore', () => {
  it('has no instruments until one is saved', async () => {
    await expect(fileInstrumentStore.names()).resolves.toEqual(new Set());
    await expect(fileInstrumentStore.read(STRINGS)).resolves.toBeUndefined();
  });

  it('keeps an instrument as a folder of WAV files and how it plays them', async () => {
    await fileInstrumentStore.save(STRINGS, INSTRUMENT, [RECORDING]);
    const wav = documents.get('documents/instruments/warm-strings/0.wav');
    if (!(wav instanceof Uint8Array)) throw new Error('The recording is saved as bytes.');
    expect(new TextDecoder().decode(wav.subarray(0, 4))).toBe('RIFF');
    await expect(fileInstrumentStore.names()).resolves.toEqual(new Set(['warm-strings']));
    await expect(fileInstrumentStore.read(STRINGS)).resolves.toEqual(INSTRUMENT);
    expect(fileInstrumentStore.uriOf(STRINGS, '0.wav')).toBe(
      'file:///documents/instruments/warm-strings/0.wav',
    );
  });

  it('does not list an instrument whose save was cut short', async () => {
    writesCutShort.add('documents/instruments/warm-strings/0.wav.next');
    await expect(fileInstrumentStore.save(STRINGS, INSTRUMENT, [RECORDING])).rejects.toThrow();
    await expect(fileInstrumentStore.names()).resolves.toEqual(new Set());
  });

  it('replaces an instrument saved again by its name, leaving no old recordings', async () => {
    await fileInstrumentStore.save(STRINGS, INSTRUMENT, [
      RECORDING,
      { ...RECORDING, file: '1.wav' },
    ]);
    await fileInstrumentStore.save(STRINGS, INSTRUMENT, [RECORDING]);
    expect(documents.has('documents/instruments/warm-strings/1.wav')).toBe(false);
  });

  it('reads nothing from a description someone broke', async () => {
    await fileInstrumentStore.save(STRINGS, INSTRUMENT, [RECORDING]);
    documents.set('documents/instruments/warm-strings/instrument.json', '{"zones": "all"}');
    await expect(fileInstrumentStore.read(STRINGS)).resolves.toBeUndefined();
  });

  it('forgets one instrument, or all of them', async () => {
    const cello = requireRecordingName('cello');
    await fileInstrumentStore.save(STRINGS, INSTRUMENT, [RECORDING]);
    await fileInstrumentStore.save(cello, INSTRUMENT, [RECORDING]);
    await fileInstrumentStore.remove(STRINGS);
    await expect(fileInstrumentStore.names()).resolves.toEqual(new Set(['cello']));
    await fileInstrumentStore.removeAll();
    await expect(fileInstrumentStore.names()).resolves.toEqual(new Set());
    await fileInstrumentStore.remove(cello);
    await fileInstrumentStore.removeAll();
  });
});
