import { fitMelody } from '@/domain/melody/fitMelody';
import type { SungNote } from '@/domain/melody/sungNotes';
import {
  takeChannel,
  TAKE_ROLES,
  type TakeRecordings,
  type TakeRole,
} from '@/domain/recording/guidedTakes';
import { createInstrumentChannel } from '@/domain/song/channels';
import { DEFAULT_MASTER, DEFAULT_SONG_SETTINGS } from '@/domain/song/defaults';
import { fitDrumSteps, formatDrumSteps } from '@/domain/song/drumSteps';
import { requireChannelId, requirePatternName } from '@/domain/song/ids';
import { STEPS_PER_BAR, STEPS_PER_BEAT } from '@/domain/song/limits';
import { createPattern } from '@/domain/song/patterns';
import type { DrumStep, Song } from '@/domain/song/types';
import { INSTRUMENTS } from '@/domain/sounds/catalog';

import { BEAT_STYLE_IDS, BEAT_STYLES, type BeatStyleId } from './beatStyles';
import { pickOne, randomInteger, seededRandom, type Random } from './seededRandom';

/** All a beat is made from: the same recipe makes the same beat. */
export type BeatRecipe = {
  readonly style: BeatStyleId;
  readonly seed: number;
};

/** A beat before it is a song: what each sound plays, and how. */
export type BeatPlan = {
  readonly recipe: BeatRecipe;
  readonly bpm: number;
  readonly swing: number;
  readonly steps: Readonly<Record<TakeRole, readonly DrumStep[]>>;
  /** Semitones each sound is tuned by. */
  readonly tuning: Readonly<Record<TakeRole, number>>;
};

/** A beat is two bars: the groove, then the groove again or another, often ending in a fill. */
export const BEAT_BARS = 2;
/** How likely the second bar plays another of the style's grooves than the first. */
const SECOND_GROOVE_CHANCE = 0.35;
/** How likely the beat ends in a fill. */
const FILL_CHANCE = 0.6;
const FILL_ROLES = ['snap', 'tick'] as const satisfies readonly TakeRole[];
const BEAT_PATTERN = requirePatternName('main');
const MELODY_CHANNEL = requireChannelId('melody');

/**
 * The beat a recipe makes: the style's grooves picked and varied by its seed, with quiet extra
 * hits, a fill now and then, a tempo, a swing and a tuning of the sounds from the style's ranges.
 */
export const planBeat = (recipe: BeatRecipe): BeatPlan => {
  const style = BEAT_STYLES[recipe.style];
  const random = seededRandom(recipe.seed ^ styleSalt(recipe.style));
  const steps = {
    low: barsOf(style.grooves.low, style.ghosts.low, random),
    snap: barsOf(style.grooves.snap, style.ghosts.snap, random),
    tick: barsOf(style.grooves.tick, style.ghosts.tick, random),
  };
  if (random() < FILL_CHANCE) {
    const role = pickOne(random, FILL_ROLES);
    steps[role] = withFill(steps[role], fitDrumSteps(pickOne(random, style.fills), STEPS_PER_BEAT));
  }
  return {
    recipe,
    bpm: randomInteger(random, style.bpm.min, style.bpm.max),
    swing: randomInteger(random, style.swing.min, style.swing.max),
    steps,
    tuning: {
      low: randomInteger(random, style.tuning.low.min, style.tuning.low.max),
      snap: randomInteger(random, style.tuning.snap.min, style.tuning.snap.max),
      tick: randomInteger(random, style.tuning.tick.min, style.tuning.tick.max),
    },
  };
};

/** What a beat plays, as text: two beats that play the same hits read the same. */
export const beatFingerprint = (plan: BeatPlan): string =>
  TAKE_ROLES.map((role) => formatDrumSteps(plan.steps[role])).join('/');

/**
 * The beat as a song, a two-bar loop with one drum for each role. A drum plays the role's
 * recording, or its own sound when the role has none. A tune hummed or whistled, if there is one,
 * plays on the style's lead, fitted to the beat, and sets the song's key.
 */
export const beatSong = (
  plan: BeatPlan,
  recordings: TakeRecordings,
  tune: readonly SungNote[] = [],
): Song => {
  const voices = TAKE_ROLES.map((role) => ({
    role,
    channel: { ...takeChannel(role, recordings[role]), pitch: plan.tuning[role] },
  }));
  const drums = voices.map(({ channel }) => channel);
  const lead = BEAT_STYLES[plan.recipe.style].lead;
  const { lowest, highest } = INSTRUMENTS[lead];
  const melody = fitMelody(tune, { bpm: plan.bpm, bars: BEAT_BARS, lowest, highest });
  const leadChannel = createInstrumentChannel(MELODY_CHANNEL, lead);
  const channels = melody === undefined ? drums : [...drums, leadChannel];
  const pattern = createPattern({ name: BEAT_PATTERN, bars: BEAT_BARS, channels });
  return {
    bpm: plan.bpm,
    swing: plan.swing,
    key: melody?.key ?? DEFAULT_SONG_SETTINGS.key,
    master: DEFAULT_MASTER,
    channels,
    patterns: [
      {
        ...pattern,
        hits: Object.fromEntries(voices.map(({ role, channel }) => [channel.id, plan.steps[role]])),
        notes: melody === undefined ? pattern.notes : { [MELODY_CHANNEL]: melody.notes },
      },
    ],
    arrangement: [],
  };
};

/** Mixed into the seed, so one seed makes unlike beats in different styles. */
const styleSalt = (style: BeatStyleId): number =>
  Math.imul(BEAT_STYLE_IDS.indexOf(style) + 1, 0x9e3779b9);

/** Two bars of a sound: a groove, then the same or another, each with its own quiet extra hits. */
const barsOf = (
  grooves: readonly [string, ...string[]],
  ghostChance: number,
  random: Random,
): DrumStep[] => {
  const first = pickOne(random, grooves);
  const second = random() < SECOND_GROOVE_CHANCE ? pickOne(random, grooves) : first;
  return [first, second].flatMap((bar) =>
    fitDrumSteps(bar, STEPS_PER_BAR).map((step) =>
      step === 0 && random() < ghostChance ? 1 : step,
    ),
  );
};

/** The steps with their last beat played as the fill. */
const withFill = (steps: readonly DrumStep[], fill: readonly DrumStep[]): DrumStep[] => [
  ...steps.slice(0, steps.length - fill.length),
  ...fill,
];
