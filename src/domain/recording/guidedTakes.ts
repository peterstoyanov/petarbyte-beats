import { createDrumChannel } from '@/domain/song/channels';
import { DEFAULT_MASTER, DEFAULT_SONG_SETTINGS } from '@/domain/song/defaults';
import { fitDrumSteps } from '@/domain/song/drumSteps';
import {
  parseRecordingName,
  requireChannelId,
  requirePatternName,
  type RecordingName,
} from '@/domain/song/ids';
import { stepCount } from '@/domain/song/limits';
import { createPattern } from '@/domain/song/patterns';
import type { DrumChannel, Pattern, Song } from '@/domain/song/types';
import type { DrumId } from '@/domain/sounds/catalog';

/** The sounds the guided recording asks for, in the order it asks. */
export const TAKE_ROLES = ['low', 'snap', 'tick'] as const;

export type TakeRole = (typeof TAKE_ROLES)[number];

/** A recording of each sound, as a beat of them needs. */
export type TakeRecordings = Readonly<Record<TakeRole, RecordingName>>;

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

/** One bar for each role: a beat that shows off all three sounds at once. */
const STARTER_STEPS = {
  low: 'x.......x.x.....',
  snap: '....x.......x...',
  tick: 'x.x.x.x.x.x.xxx.',
} as const satisfies Record<TakeRole, string>;

const STARTER_BPM = 96;
const STARTER_PATTERN = requirePatternName('main');

/**
 * The first beat made of the recorded sounds: one drum for each, named after its role and playing
 * its recording, in a one-bar loop.
 */
export const starterBeat = (recordings: Readonly<Record<TakeRole, RecordingName>>): Song => {
  const channels = TAKE_ROLES.map((role) => takeChannel(role, recordings[role]));
  const hits = Object.fromEntries(
    TAKE_ROLES.map((role) => [role, fitDrumSteps(STARTER_STEPS[role], stepCount(1))]),
  );
  return oneBarSong(channels, hits);
};

/** A song of one recording alone and silent, to hear the take through, as the studio would. */
export const takePreview = (
  role: TakeRole,
  recording: RecordingName,
): { readonly song: Song; readonly channel: DrumChannel } => {
  const channel = takeChannel(role, recording);
  return { song: oneBarSong([channel]), channel };
};

/** The drum that plays a role's recording, named after the role. */
export const takeChannel = (role: TakeRole, recording: RecordingName): DrumChannel => ({
  ...createDrumChannel(requireChannelId(role), GUIDED_TAKES[role].standIn),
  recording,
});

const oneBarSong = (channels: DrumChannel[], hits?: Pattern['hits']): Song => {
  const pattern = createPattern({ name: STARTER_PATTERN, bars: 1, channels });
  return {
    bpm: STARTER_BPM,
    swing: DEFAULT_SONG_SETTINGS.swing,
    key: DEFAULT_SONG_SETTINGS.key,
    master: DEFAULT_MASTER,
    channels,
    patterns: [hits === undefined ? pattern : { ...pattern, hits }],
    arrangement: [],
  };
};
