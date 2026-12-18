import { Directory, File, Paths } from 'expo-file-system';

import { wavFile } from '@/domain/export/wavFile';
import type { Take } from '@/domain/recording/shapeTake';
import { parseRecordingName, type RecordingName } from '@/domain/song/ids';
import { parseYourInstrument, type YourInstrument } from '@/domain/sounds/yourInstrument';

import { documentFile, parseJson } from './documentFile';

/** The folder in the app's documents that holds the instruments of your own, one folder each. */
const INSTRUMENTS_FOLDER = 'instruments';
/** How an instrument plays its recordings, written last, so a folder without it is no instrument. */
const DESCRIPTION_FILE = 'instrument.json';

/** A recording of an instrument, read only when it is saved, so one at a time is in memory. */
export type RecordingToSave = {
  readonly file: string;
  readonly take: () => Promise<Take>;
};

/** Where the instruments of your own are kept; the app uses files, tests a stand-in. */
export type InstrumentStore = {
  readonly names: () => Promise<ReadonlySet<RecordingName>>;
  /** Saves an instrument and its recordings, replacing one kept by the same name. */
  readonly save: (
    name: RecordingName,
    instrument: YourInstrument,
    recordings: readonly RecordingToSave[],
  ) => Promise<void>;
  /** How the instrument plays, or undefined when it is not kept or its description is broken. */
  readonly read: (name: RecordingName) => Promise<YourInstrument | undefined>;
  /** Where one of its recordings is, for the sound engine to read it. */
  readonly uriOf: (name: RecordingName, file: string) => string;
  readonly remove: (name: RecordingName) => Promise<void>;
  readonly removeAll: () => Promise<void>;
};

const folderPath = (name: RecordingName) => `${INSTRUMENTS_FOLDER}/${name}`;
const folderOf = (name: RecordingName) => new Directory(Paths.document, INSTRUMENTS_FOLDER, name);

/**
 * Each instrument as a folder of WAV files, one for each recording, and the description of how it
 * plays them. The description is written after the recordings, so a save cut short leaves a folder
 * that is not listed, and the next save by that name starts it afresh. Nothing is sent anywhere.
 */
export const fileInstrumentStore: InstrumentStore = {
  names: async () => {
    const folder = new Directory(Paths.document, INSTRUMENTS_FOLDER);
    if (!folder.exists) return new Set();
    return new Set(
      folder.list().flatMap((entry) => {
        const name = parseRecordingName(entry.name);
        const isWhole = entry instanceof Directory && new File(entry, DESCRIPTION_FILE).exists;
        return name !== undefined && isWhole ? [name] : [];
      }),
    );
  },
  save: async (name, instrument, recordings) => {
    const folder = folderOf(name);
    if (folder.exists) folder.delete();
    for (const recording of recordings) {
      const take = await recording.take();
      await documentFile(recording.file, folderPath(name)).write(
        wavFile({ channels: [take.samples], sampleRate: take.sampleRate }),
      );
    }
    await documentFile(DESCRIPTION_FILE, folderPath(name)).write(JSON.stringify(instrument));
  },
  read: async (name) => {
    const text = await documentFile(DESCRIPTION_FILE, folderPath(name)).read();
    return text === undefined ? undefined : parseYourInstrument(parseJson(text));
  },
  uriOf: (name, file) => documentFile(file, folderPath(name)).uri(),
  remove: async (name) => {
    const folder = folderOf(name);
    if (folder.exists) folder.delete();
  },
  removeAll: async () => {
    const folder = new Directory(Paths.document, INSTRUMENTS_FOLDER);
    if (folder.exists) folder.delete();
  },
};
