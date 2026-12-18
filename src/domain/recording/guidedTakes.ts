import { createDrumChannel } from '@/domain/song/channels';
import { DEFAULT_MASTER, DEFAULT_SONG_SETTINGS } from '@/domain/song/defaults';
import {
  parseRecordingName,
  requireChannelId,
  requirePatternName,
  type RecordingName,
} from '@/domain/song/ids';
import { createPattern } from '@/domain/song/patterns';
import type { DrumChannel, Song } from '@/domain/song/types';
import type { DrumId } from '@/domain/sounds/catalog';

/** The sounds the guided recording asks for, in the order it asks. */
export const TAKE_ROLES = ['low', 'snap', 'tick'] as const;

export type TakeRole = (typeof TAKE_ROLES)[number];

/** The recordings of the sounds, one for each role at most. A role without one plays its drum. */
export type TakeRecordings = Readonly<Partial<Record<TakeRole, RecordingName>>>;

type GuidedTake = {
  /** What to record, as the screen asks for it. */
  readonly title: string;
  /** Things around the house that make such a sound. */
  readonly hint: string;
  /** The drum that plays where the recording cannot: in MIDI, in the web studio. */
  readonly standIn: DrumId;
};

export const GUIDED_TAKES = {
  low: {
    title: 'A low thump',
    hint: 'Knock on a table, tap the bottom of a cup, or say "boom".',
    standIn: 'kick808',
  },
  snap: {
    title: 'A sharp crack',
    hint: 'Clap, snap your fingers, or slap a book shut.',
    standIn: 'clap',
  },
  tick: {
    title: 'A short tick',
    hint: 'Tap a glass with a spoon, click your tongue, or say "ts".',
    standIn: 'hat808',
  },
} as const satisfies Record<TakeRole, GuidedTake>;

/**
 * The name for a new recording of a role: the role and the first number not taken yet, as
 * "low-1", then "low-2". Recordings stay on the phone between beats, so a new take never
 * replaces an older one that a beat may still play.
 */
export const nextRecordingName = (role: TakeRole, taken: ReadonlySet<string>): RecordingName => {
  for (let number = 1; ; number++) {
    const name = parseRecordingName(`${role}-${number}`);
    if (name !== undefined && !taken.has(name)) return name;
  }
};

/**
 * The person's latest recording of each sound: the take of each role with the highest number,
 * as "low-3" after "low-2". Other names are no take of a role and are passed over.
 */
export const latestTakes = (names: Iterable<RecordingName>): TakeRecordings => {
  const latest: Partial<
    Record<TakeRole, { readonly name: RecordingName; readonly number: number }>
  > = {};
  for (const name of names) {
    const take = TAKE_NAME.exec(name);
    const role = TAKE_ROLES.find((each) => each === take?.[1]);
    const number = Number(take?.[2]);
    if (role === undefined) continue;
    if ((latest[role]?.number ?? 0) < number) latest[role] = { name, number };
  }
  return Object.fromEntries(
    TAKE_ROLES.flatMap((role) => {
      const take = latest[role];
      return take === undefined ? [] : [[role, take.name]];
    }),
  );
};

/** A take's name: its role and its number, as nextRecordingName gives them. */
const TAKE_NAME = /^([a-z]+)-([1-9]\d*)$/;

/** The role of a take by its name, or undefined for a name nextRecordingName never gives. */
export const takeRoleOf = (name: string): TakeRole | undefined => {
  const role = TAKE_NAME.exec(name)?.[1];
  return TAKE_ROLES.find((each) => each === role);
};

/** Whether a name is one nextRecordingName gives, which a sound of another kind must not take. */
export const isTakeName = (name: string): boolean => takeRoleOf(name) !== undefined;

const PREVIEW_BPM = 96;
const PREVIEW_PATTERN = requirePatternName('main');

/** A song of one recording alone and silent, to hear the take through, as the studio would. */
export const takePreview = (
  role: TakeRole,
  recording: RecordingName,
): { readonly song: Song; readonly channel: DrumChannel } => {
  const channel = takeChannel(role, recording);
  return { song: oneBarSong([channel]), channel };
};

/** The drum of a role, named after it, playing the role's recording when there is one. */
export const takeChannel = (role: TakeRole, recording?: RecordingName): DrumChannel => {
  const drum = createDrumChannel(requireChannelId(role), GUIDED_TAKES[role].standIn);
  return recording === undefined ? drum : { ...drum, recording };
};

const oneBarSong = (channels: DrumChannel[]): Song => {
  const pattern = createPattern({ name: PREVIEW_PATTERN, bars: 1, channels });
  return {
    bpm: PREVIEW_BPM,
    swing: DEFAULT_SONG_SETTINGS.swing,
    key: DEFAULT_SONG_SETTINGS.key,
    master: DEFAULT_MASTER,
    channels,
    patterns: [pattern],
    arrangement: [],
  };
};
