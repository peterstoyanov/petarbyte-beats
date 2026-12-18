import {
  composeSong,
  outlineSong,
  type SongRecipe,
  type SongTune,
} from '@/domain/composer/composeSong';
import { SECTION_BARS, sectionName } from '@/domain/composer/form';
import type { DrumRole, GenreFamily } from '@/domain/composer/genre';
import { GENRES, isGenreId, type GenreId } from '@/domain/composer/genres';
import { fitMelody } from '@/domain/melody/fitMelody';
import type { SungNote } from '@/domain/melody/sungNotes';
import { parseKey } from '@/domain/music/scales';
import { randomInteger, seededRandom } from '@/domain/random/seededRandom';
import { TAKE_ROLES, type TakeRecordings, type TakeRole } from '@/domain/recording/guidedTakes';
import { formatDrumSteps } from '@/domain/song/drumSteps';
import { requireChannelId, type ChannelId } from '@/domain/song/ids';
import { STEPS_PER_BAR, type BarCount, type Range } from '@/domain/song/limits';
import type { Channel, DrumStep, Note, Pattern, Song } from '@/domain/song/types';
import { INSTRUMENTS } from '@/domain/sounds/catalog';

/** All a beat is made from: the same recipe makes the same beat. Its style is a genre. */
export type BeatRecipe = {
  readonly style: GenreId;
  readonly seed: number;
};

/** A seed as a link writes it: a whole number, at most nine digits, with no sign. */
const SEED_TEXT = /^\d{1,9}$/;

/**
 * The recipe a link names with its style and seed, as `style=amapiano&seed=32`, or undefined
 * unless it names both, and both are ones a beat can be made of.
 */
export const parseBeatRecipe = (style: unknown, seed: unknown): BeatRecipe | undefined => {
  if (!isGenreId(style) || typeof seed !== 'string' || !SEED_TEXT.test(seed)) return undefined;
  return { style, seed: Number(seed) };
};

/** A beat before the person's sounds are in it: a whole song, and how their sounds play in it. */
export type BeatPlan = {
  readonly recipe: BeatRecipe;
  /** The song the composer writes for the recipe, from its intro to its outro. */
  readonly song: Song;
  /** Which of the song's patterns is its hook, the part a beat plays first, over and over. */
  readonly hookIndex: number;
  /** What each sound plays in the first bars of the hook, as the screen shows it. */
  readonly steps: Readonly<Record<TakeRole, readonly DrumStep[]>>;
  /** Semitones each recorded sound is tuned by. */
  readonly tuning: Readonly<Record<TakeRole, number>>;
};

/** The drum of the song that each recorded sound plays. */
export const TAKE_DRUMS = {
  low: 'kick',
  snap: 'snare',
  tick: 'hat',
} as const satisfies Record<TakeRole, DrumRole>;
/** What a video of a beat shows: the drums the recorded sounds play, then the bass and the lead. */
export const REEL_CHANNELS: readonly ChannelId[] = [
  ...TAKE_ROLES.map((role) => TAKE_DRUMS[role]),
  'bass',
  'lead',
].map(requireChannelId);
/** How many bars of the hook the screen shows. */
export const SHOWN_BARS = 2;
/** A tune fills two bars, and plays twice in each chorus. */
const TUNE_BARS = 2 satisfies BarCount;
const TUNE_STEPS = TUNE_BARS * STEPS_PER_BAR;

const EVEN_TUNING = {
  low: { min: -3, max: 0 },
  snap: { min: -1, max: 2 },
  tick: { min: 0, max: 3 },
} as const satisfies Record<TakeRole, Range>;

/** Semitones each sound can be tuned by, so the same takes sound new from beat to beat. */
const TUNINGS = {
  // Hip hop wants a deep kick, a band a sound near the one played.
  hipHop: { low: { min: -5, max: -1 }, snap: { min: -1, max: 2 }, tick: { min: 0, max: 3 } },
  latin: EVEN_TUNING,
  electronic: EVEN_TUNING,
  band: { low: { min: -2, max: 0 }, snap: { min: -1, max: 1 }, tick: { min: 0, max: 2 } },
} as const satisfies Record<GenreFamily, Record<TakeRole, Range>>;
/** Mixed into the seed for the tuning, so it draws apart from the composer. */
const TUNING_SALT = 0x5bd1e995;

/**
 * The beat a recipe makes: the song the composer writes in the recipe's genre, from its seed,
 * and a tuning of the recorded sounds. The same recipe is the same song as a built-in song of
 * that genre and seed, so any of those can be played with a person's sounds.
 */
export const planBeat = (recipe: BeatRecipe): BeatPlan => {
  const song = composeSong(songRecipeOf(recipe));
  const hookIndex = hookIndexOf(song, recipe.style);
  const hook = song.patterns[hookIndex] ?? song.patterns[0];
  const shown = (role: TakeRole) => drumSteps(hook, role).slice(0, SHOWN_BARS * STEPS_PER_BAR);
  const random = seededRandom(recipe.seed ^ TUNING_SALT);
  const ranges = TUNINGS[GENRES[recipe.style].family];
  const tuningOf = (role: TakeRole) => randomInteger(random, ranges[role].min, ranges[role].max);
  return {
    recipe,
    song,
    hookIndex,
    steps: { low: shown('low'), snap: shown('snap'), tick: shown('tick') },
    tuning: { low: tuningOf('low'), snap: tuningOf('snap'), tick: tuningOf('tick') },
  };
};

/**
 * What a beat plays, as text: its style and what the recorded sounds play in its hook. Two beats
 * that read the same sound alike, though their notes may differ.
 */
export const beatFingerprint = (plan: BeatPlan): string => {
  const hook = plan.song.patterns[plan.hookIndex] ?? plan.song.patterns[0];
  return [
    plan.recipe.style,
    ...TAKE_ROLES.map((role) => formatDrumSteps(drumSteps(hook, role))),
  ].join('/');
};

/**
 * The beat as a song: the whole song, its kick, snare and hat playing the recordings, each tuned
 * for the beat. A drum with no recording keeps the genre's sound. A tune hummed or whistled, if
 * there is one, is the hook of every chorus, and the song moves to the key it was heard in.
 */
export const beatSong = (
  plan: BeatPlan,
  recordings: TakeRecordings,
  tune: readonly SungNote[] = [],
): Song => {
  const sung = tuneOf(plan, tune);
  const song = sung === undefined ? plan.song : composeSong(songRecipeOf(plan.recipe), sung);
  return {
    ...song,
    channels: song.channels.map((channel) => withTake(channel, recordings, plan.tuning)),
  };
};

const songRecipeOf = ({ style, seed }: BeatRecipe): SongRecipe => ({ genre: style, seed });

/** The hook is the chorus, by the name the genre gives it; every form has one. */
const hookIndexOf = (song: Song, style: GenreId): number => {
  const name = sectionName('chorus', GENRES[style].family);
  return Math.max(
    0,
    song.patterns.findIndex((pattern) => pattern.name === name),
  );
};

const drumSteps = (pattern: Pattern, role: TakeRole): readonly DrumStep[] =>
  pattern.hits[requireChannelId(TAKE_DRUMS[role])] ?? [];

/** A tune fitted to two bars in the lead's range, twice over the four bars of a chorus. */
const tuneOf = (plan: BeatPlan, tune: readonly SungNote[]): SongTune | undefined => {
  const { lowest, highest } = INSTRUMENTS[outlineSong(songRecipeOf(plan.recipe)).sounds.lead];
  const melody = fitMelody(tune, { bpm: plan.song.bpm, bars: TUNE_BARS, lowest, highest });
  const key = melody && parseKey(melody.key);
  if (melody === undefined || key === undefined) return undefined;
  return { key, hook: repeated(melody.notes, SECTION_BARS / TUNE_BARS) };
};

const repeated = (notes: readonly Note[], times: number): Note[] =>
  Array.from({ length: times }, (_, time) =>
    notes.map((note) => ({ ...note, step: note.step + time * TUNE_STEPS })),
  ).flat();

/** A drum the person recorded a sound for plays the recording, tuned for the beat. */
const withTake = (
  channel: Channel,
  recordings: TakeRecordings,
  tuning: BeatPlan['tuning'],
): Channel => {
  const role = TAKE_ROLES.find((take) => TAKE_DRUMS[take] === channel.id);
  const recording = role && recordings[role];
  if (channel.kind !== 'drum' || role === undefined || recording === undefined) return channel;
  return { ...channel, recording, pitch: tuning[role] };
};
