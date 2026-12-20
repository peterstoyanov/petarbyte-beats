import type { MidiNote } from '@/domain/music/notes';
import { shapeTake, waveformBars, type Take } from '@/domain/recording/shapeTake';
import type { RecordingName } from '@/domain/song/ids';
import { rootOfRecording, type RecordingRoot } from '@/domain/sounds/rootOfRecording';
import type { ByteSource } from '@/domain/sounds/soundFont/byteSource';
import {
  instrumentFromPreset,
  LARGEST_PRESET_BYTES,
  presetBytes,
  type PresetInstrument,
} from '@/domain/sounds/soundFont/instrumentFromPreset';
import { presetZones } from '@/domain/sounds/soundFont/presetZones';
import {
  readSoundFont,
  SoundFontError,
  type SoundFont,
  type SoundFontPreset,
  type SoundFontProblem,
} from '@/domain/sounds/soundFont/readSoundFont';
import { recordingSamples } from '@/domain/sounds/soundFont/recordingSamples';
import {
  oneRecordingInstrument,
  zonesFor,
  type YourInstrument,
} from '@/domain/sounds/yourInstrument';
import type { YourSound } from '@/domain/sounds/yourSound';
import type { InstrumentStore } from '@/storage/instrumentFiles';
import type { RecordingStore } from '@/storage/recordingFiles';

import { BRING_IN_MESSAGES } from './bringInMessages';

/** A file the person picked, read a piece at a time. */
export type PickedSource = ByteSource & {
  readonly name: string;
  readonly uri: string;
};

/** A sound file brought in: the sound in it, shaped both ways it can be kept. */
export type SoundBroughtIn = {
  readonly kind: 'sound';
  /** The first sound in the file, ready to play as a hit. */
  readonly hit: Take;
  /** The sound kept longer, as a note an instrument plays. */
  readonly note: Take;
  /** The note's loudness over its length, for drawing it. */
  readonly waveform: readonly number[];
  /** The key the note plays at, or undefined when it has no clear pitch. */
  readonly root: RecordingRoot | undefined;
  /** How it is best kept: a sound with a clear pitch, held, plays as an instrument. */
  readonly suggested: YourSound['form'];
};

/** A SoundFont brought in: its presets, read without their recordings. */
export type SoundFontBroughtIn = {
  readonly kind: 'soundFont';
  readonly font: SoundFont;
};

export type BroughtIn = SoundBroughtIn | SoundFontBroughtIn;

/** Why a file could not be brought in, to be told in the language the app speaks. */
export type BringInProblem =
  | {
      readonly kind: SoundFontProblem | 'noInstruments' | 'notSound' | 'silent' | 'unreadable';
    }
  | { readonly kind: 'noRecordings' | 'tooLarge'; readonly preset: string };

/** A file that could not be brought in, with why; its message is the English of it. */
export class BringInError extends Error {
  override readonly name = 'BringInError';

  constructor(readonly problem: BringInProblem) {
    super(BRING_IN_MESSAGES.en.problem(problem));
  }
}

/** A hit kept from a file may ring longer than one made at the microphone, as a crash does. */
const LONGEST_HIT_SECONDS = 6;
/** A note keeps enough to be held; a sustained instrument loops, a file's note fades. */
const LONGEST_NOTE_SECONDS = 12;
/** A sound shorter than this is a hit, even when it has a pitch. */
const SHORTEST_NOTE_SECONDS = 0.4;
const WAVEFORM_BARS = 48;
/** The key a note with no clear pitch plays at its own pitch on: middle C. */
export const UNPITCHED_ROOT: MidiNote = 60;
/** How long a note brought in from a file rings after its key is let go. */
const NOTE_RELEASE_SECONDS = 0.3;
const ONE_RECORDING = '0.wav';
const RIFF_HEADER_BYTES = 12;

/**
 * What a picked file holds: a SoundFont, read by its header, or a sound, decoded by the phone.
 * Anything else, or a sound of only silence, is a BringInError.
 */
export const readPicked = async (
  file: PickedSource,
  decode: (uri: string) => Promise<Take>,
): Promise<BroughtIn> => {
  if (isSoundFont(await file.read(0, RIFF_HEADER_BYTES))) {
    try {
      const font = await readSoundFont(file);
      if (font.presets.length === 0) throw new BringInError({ kind: 'noInstruments' });
      return { kind: 'soundFont', font };
    } catch (error) {
      if (error instanceof SoundFontError) throw new BringInError({ kind: error.problem });
      throw error;
    }
  }
  let take: Take;
  try {
    take = await decode(file.uri);
  } catch {
    throw new BringInError({ kind: 'notSound' });
  }
  const hit = shapeTake(take, { longestSeconds: LONGEST_HIT_SECONDS });
  const note = shapeTake(take, { longestSeconds: LONGEST_NOTE_SECONDS });
  if (hit === undefined || note === undefined) throw new BringInError({ kind: 'silent' });
  const root = rootOfRecording(note);
  const isHeld = note.samples.length / note.sampleRate >= SHORTEST_NOTE_SECONDS;
  return {
    kind: 'sound',
    hit,
    note,
    waveform: waveformBars(note.samples, WAVEFORM_BARS),
    root,
    suggested: root !== undefined && isHeld ? 'instrument' : 'hit',
  };
};

const isSoundFont = (header: Uint8Array): boolean => {
  const text = String.fromCharCode(...header);
  return text.startsWith('RIFF') && text.slice(8, 12) === 'sfbk';
};

/** Keeps a sound brought in as a hit, which any drum can then play. */
export const keepHit = async (
  store: RecordingStore,
  name: RecordingName,
  brought: SoundBroughtIn,
): Promise<YourSound> => {
  await store.save(name, brought.hit);
  return { form: 'hit', name };
};

/** Keeps a sound brought in as an instrument, its root key played at the sound's own pitch. */
export const keepNote = async (
  store: InstrumentStore,
  name: RecordingName,
  brought: SoundBroughtIn,
  rootKey: MidiNote,
): Promise<YourSound> => {
  const instrument = noteInstrument(brought, rootKey);
  await store.save(name, instrument, [
    { file: ONE_RECORDING, take: () => Promise.resolve(brought.note) },
  ]);
  return { form: 'instrument', name, releaseSeconds: instrument.releaseSeconds };
};

/** The sound brought in as an instrument, its root key as picked: in tune if it is the one heard. */
export const noteInstrument = (brought: SoundBroughtIn, rootKey: MidiNote): YourInstrument =>
  oneRecordingInstrument({
    file: ONE_RECORDING,
    rootKey,
    centsOff: brought.root?.key === rootKey ? brought.root.cents : 0,
    releaseSeconds: NOTE_RELEASE_SECONDS,
  });

/** The preset as an instrument, or a BringInError when it has nothing to play or is too large. */
export const presetInstrument = (font: SoundFont, preset: SoundFontPreset): PresetInstrument => {
  const made = instrumentFromPreset(presetZones(font, preset));
  if (made === undefined) throw new BringInError({ kind: 'noRecordings', preset: preset.name });
  if (presetBytes(made) > LARGEST_PRESET_BYTES) {
    throw new BringInError({ kind: 'tooLarge', preset: preset.name });
  }
  return made;
};

/** Keeps a preset of a SoundFont as an instrument, each of its recordings copied out of the file. */
export const keepPreset = async (
  store: InstrumentStore,
  name: RecordingName,
  file: ByteSource,
  font: SoundFont,
  preset: SoundFontPreset,
): Promise<YourSound> => {
  const { instrument, recordings } = presetInstrument(font, preset);
  await store.save(
    name,
    instrument,
    recordings.map((recording) => ({
      file: recording.file,
      take: async () => ({
        samples: await recordingSamples(file, font, recording),
        sampleRate: recording.sampleRate,
      }),
    })),
  );
  return { form: 'instrument', name, releaseSeconds: instrument.releaseSeconds };
};

/**
 * The preset's recordings a phrase needs, read from the file, so it is heard at once without the
 * rest of its recordings: a whole piano can have dozens.
 */
export const presetRecordingsFor = async (
  file: ByteSource,
  font: SoundFont,
  made: PresetInstrument,
  notes: readonly MidiNote[],
  velocity: number,
): Promise<Map<string, Take>> => {
  const needed = new Set(
    notes.flatMap((midi) => zonesFor(made.instrument, midi, velocity).map(({ zone }) => zone.file)),
  );
  const recordings = made.recordings.filter((recording) => needed.has(recording.file));
  return new Map(
    await Promise.all(
      recordings.map(
        async (recording) =>
          [
            recording.file,
            {
              samples: await recordingSamples(file, font, recording),
              sampleRate: recording.sampleRate,
            },
          ] as const,
      ),
    ),
  );
};
