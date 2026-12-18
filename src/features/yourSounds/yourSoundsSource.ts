import type { RecordingSource } from '@/audio/recordings/recordingBank';
import { fileInstrumentStore, type InstrumentStore } from '@/storage/instrumentFiles';
import { fileRecordingStore, type RecordingStore } from '@/storage/recordingFiles';

/** The sound engine's way to the sounds of your own, over where they are kept. */
export const yourSoundsSource = (
  recordings: RecordingStore,
  instruments: InstrumentStore,
): RecordingSource => ({
  hitUri: recordings.uriOf,
  instrument: async (name) => {
    const instrument = await instruments.read(name);
    return instrument === undefined
      ? undefined
      : { instrument, uriOf: (file) => instruments.uriOf(name, file) };
  },
});

/** Where the app keeps the sounds of your own: in its documents, on the phone. */
export const YOUR_SOUNDS_SOURCE = yourSoundsSource(fileRecordingStore, fileInstrumentStore);
