import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook, waitFor } from '@testing-library/react-native';

import { requireRecordingName } from '@/domain/song/ids';
import { oneRecordingInstrument } from '@/domain/sounds/yourInstrument';
import { useYourSounds } from '@/features/yourSounds/useYourSounds';
import { YOUR_SOUNDS_SOURCE, yourSoundsSource } from '@/features/yourSounds/yourSoundsSource';
import { fileInstrumentStore, type InstrumentStore } from '@/storage/instrumentFiles';
import { fileRecordingStore } from '@/storage/recordingFiles';

import { clearDocuments, documents } from '../../support/memoryDocuments';

jest.mock('expo-file-system', () => jest.requireActual('../../support/memoryDocuments'));

afterEach(clearDocuments);

const TAKE = { samples: new Float32Array([0, 0.5, -0.5, 0]), sampleRate: 44_100 };
const RECORDING = { file: '0.wav', take: () => Promise.resolve(TAKE) };
const INSTRUMENT = oneRecordingInstrument({ file: '0.wav', rootKey: 60, releaseSeconds: 0.7 });
const STORES = { recordings: fileRecordingStore, instruments: fileInstrumentStore };

describe('useYourSounds', () => {
  it('lists the hits, then the instruments, each in the order of its name', async () => {
    await fileRecordingStore.save(requireRecordingName('snap-1'), TAKE);
    await fileRecordingStore.save(requireRecordingName('door'), TAKE);
    await fileInstrumentStore.save(requireRecordingName('viola'), INSTRUMENT, [RECORDING]);
    await fileInstrumentStore.save(requireRecordingName('cello'), INSTRUMENT, [RECORDING]);
    const { result } = await renderHook(() => useYourSounds(STORES));
    await waitFor(() => expect(result.current.sounds).toHaveLength(4));
    expect(result.current.sounds).toEqual([
      { form: 'hit', name: 'door' },
      { form: 'hit', name: 'snap-1' },
      { form: 'instrument', name: 'cello', releaseSeconds: 0.7 },
      { form: 'instrument', name: 'viola', releaseSeconds: 0.7 },
    ]);
  });

  it('reads them again when asked, as after one is brought in', async () => {
    const { result } = await renderHook(() => useYourSounds(STORES));
    await waitFor(() => expect(result.current.sounds).toEqual([]));
    await fileRecordingStore.save(requireRecordingName('door'), TAKE);
    await act(async () => result.current.refresh());
    await waitFor(() => expect(result.current.sounds).toHaveLength(1));
  });

  it('leaves out an instrument whose description is broken, and lists none if reading fails', async () => {
    await fileInstrumentStore.save(requireRecordingName('cello'), INSTRUMENT, [RECORDING]);
    documents.set('documents/instruments/cello/instrument.json', 'not json');
    const { result } = await renderHook(() => useYourSounds(STORES));
    await waitFor(() => expect(result.current.sounds).toEqual([]));

    const failing: InstrumentStore = {
      ...fileInstrumentStore,
      names: () => Promise.reject(new Error('Busy')),
    };
    const broken = await renderHook(() =>
      useYourSounds({ recordings: fileRecordingStore, instruments: failing }),
    );
    await waitFor(() => expect(broken.result.current.sounds).toEqual([]));
  });
});

describe('yourSoundsSource', () => {
  it('finds hits and instruments where they are kept', async () => {
    const cello = requireRecordingName('cello');
    await fileInstrumentStore.save(cello, INSTRUMENT, [RECORDING]);
    const source = yourSoundsSource(fileRecordingStore, fileInstrumentStore);
    expect(source.hitUri(requireRecordingName('door'))).toBe(
      'file:///documents/recordings/door.wav',
    );
    const stored = await source.instrument(cello);
    expect(stored?.instrument).toEqual(INSTRUMENT);
    expect(stored?.uriOf('0.wav')).toBe('file:///documents/instruments/cello/0.wav');
    await expect(
      YOUR_SOUNDS_SOURCE.instrument(requireRecordingName('gone')),
    ).resolves.toBeUndefined();
  });
});
