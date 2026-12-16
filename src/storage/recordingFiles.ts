import { Directory, Paths } from 'expo-file-system';

import { wavFile } from '@/domain/export/wavFile';
import type { Take } from '@/domain/recording/shapeTake';
import { parseRecordingName, type RecordingName } from '@/domain/song/ids';

import { documentFile } from './documentFile';

/** The folder in the app's documents that holds the sounds recorded on the phone. */
const RECORDINGS_FOLDER = 'recordings';
const WAV_EXTENSION = '.wav';

/** Where the sounds recorded on the phone are kept; the app uses files, tests a stand-in. */
export type RecordingStore = {
  /** The names of the recordings kept. */
  readonly names: () => Promise<ReadonlySet<RecordingName>>;
  readonly save: (name: RecordingName, take: Take) => Promise<void>;
  /** Where a recording is, for the sound engine to read it. */
  readonly uriOf: (name: RecordingName) => string;
  /** Forgets one recording, as a take done again. */
  readonly remove: (name: RecordingName) => Promise<void>;
  /** Forgets every recording, as when the person asks to. */
  readonly removeAll: () => Promise<void>;
};

const recordingFile = (name: RecordingName) =>
  documentFile(`${name}${WAV_EXTENSION}`, RECORDINGS_FOLDER);

/**
 * Each recording as a WAV file of its own, named after the recording. They stay on the phone,
 * in the app's documents: nothing is sent anywhere.
 */
export const fileRecordingStore: RecordingStore = {
  names: async () => {
    const folder = new Directory(Paths.document, RECORDINGS_FOLDER);
    if (!folder.exists) return new Set();
    return new Set(folder.list().flatMap((entry) => recordingNameOf(entry.name)));
  },
  save: (name, take) =>
    recordingFile(name).write(wavFile({ channels: [take.samples], sampleRate: take.sampleRate })),
  uriOf: (name) => recordingFile(name).uri(),
  remove: (name) => recordingFile(name).remove(),
  removeAll: async () => {
    const folder = new Directory(Paths.document, RECORDINGS_FOLDER);
    if (folder.exists) folder.delete();
  },
};

/** The recording a file in the folder holds, if it is one: a half-written save is not. */
const recordingNameOf = (fileName: string): RecordingName[] => {
  if (!fileName.endsWith(WAV_EXTENSION)) return [];
  const name = parseRecordingName(fileName.slice(0, -WAV_EXTENSION.length));
  return name === undefined ? [] : [name];
};
