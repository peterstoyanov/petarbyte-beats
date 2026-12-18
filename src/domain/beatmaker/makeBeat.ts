import { fitMelody } from '@/domain/melody/fitMelody';
import type { SungNote } from '@/domain/melody/sungNotes';
import { parseKey } from '@/domain/music/scales';
import { pickOne, randomInteger, seededRandom, type Random } from '@/domain/random/seededRandom';
import {
  takeChannel,
  TAKE_ROLES,
  type TakeRecordings,
  type TakeRole,
} from '@/domain/recording/guidedTakes';
import { createInstrumentChannel } from '@/domain/song/channels';
import { DEFAULT_MASTER, DEFAULT_MIXER } from '@/domain/song/defaults';
import { fitDrumSteps, formatDrumSteps } from '@/domain/song/drumSteps';
import { requireChannelId, requirePatternName } from '@/domain/song/ids';
import { STEPS_PER_BAR, STEPS_PER_BEAT } from '@/domain/song/limits';
import { createPattern } from '@/domain/song/patterns';
import type { DrumStep, Mixer, Song } from '@/domain/song/types';
import { INSTRUMENTS } from '@/domain/sounds/catalog';

import { keyName, partNotes, planHarmony, type BeatHarmony } from './beatParts';
import { BEAT_STYLE_IDS, BEAT_STYLES, type BeatStyleId } from './beatStyles';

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
  /** The bass, the chords and the lead over the drums. */
  readonly harmony: BeatHarmony;
};

/** A beat is two bars: the groove, then the groove again or another, often ending in a fill. */
export const BEAT_BARS = 2;
/** How likely the second bar plays another of the style's grooves than the first. */
const SECOND_GROOVE_CHANCE = 0.35;
/** How likely the beat ends in a fill. */
const FILL_CHANCE = 0.6;
const FILL_ROLES = ['snap', 'tick'] as const satisfies readonly TakeRole[];
const BEAT_PATTERN = requirePatternName('main');
const BASS_CHANNEL = requireChannelId('bass');
const CHORDS_CHANNEL = requireChannelId('chords');
const MELODY_CHANNEL = requireChannelId('melody');
/** The chords and the lead sit under the drums, and ring a little in the room. */
const PART_MIXERS = {
  bass: { ...DEFAULT_MIXER, volume: 0.75 },
  chords: { ...DEFAULT_MIXER, volume: 0.5, reverb: 0.25 },
  lead: { ...DEFAULT_MIXER, volume: 0.6, reverb: 0.2 },
} as const satisfies Record<string, Mixer>;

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
  // Drawn in this order, after the drums, so a recipe still makes the drums it always made.
  const bpm = randomInteger(random, style.bpm.min, style.bpm.max);
  const swing = randomInteger(random, style.swing.min, style.swing.max);
  const tuning = {
    low: randomInteger(random, style.tuning.low.min, style.tuning.low.max),
    snap: randomInteger(random, style.tuning.snap.min, style.tuning.snap.max),
    tick: randomInteger(random, style.tuning.tick.min, style.tuning.tick.max),
  };
  const harmony = planHarmony({ parts: style.parts, kick: steps.low, bars: BEAT_BARS, random });
  return { recipe, bpm, swing, steps, tuning, harmony };
};

/** What a beat plays, as text: two beats that play the same hits read the same. */
export const beatFingerprint = (plan: BeatPlan): string =>
  TAKE_ROLES.map((role) => formatDrumSteps(plan.steps[role])).join('/');

/**
 * The beat as a song, a two-bar loop with one drum for each role, a bass, chords and a lead. A
 * drum plays the role's recording, or its own sound when the role has none. A tune hummed or
 * whistled, if there is one, is the lead, fitted to the beat, and the song is in the key it was
 * heard in.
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
  const { parts } = BEAT_STYLES[plan.recipe.style];
  const { lowest, highest } = INSTRUMENTS[parts.lead.sound];
  const melody = fitMelody(tune, { bpm: plan.bpm, bars: BEAT_BARS, lowest, highest });
  const key = (melody && parseKey(melody.key)) ?? plan.harmony.key;
  const notes = partNotes(plan.harmony, parts, key);
  const channels = [
    ...voices.map(({ channel }) => channel),
    { ...createInstrumentChannel(BASS_CHANNEL, parts.bass.sound), mixer: PART_MIXERS.bass },
    { ...createInstrumentChannel(CHORDS_CHANNEL, parts.chords.sound), mixer: PART_MIXERS.chords },
    { ...createInstrumentChannel(MELODY_CHANNEL, parts.lead.sound), mixer: PART_MIXERS.lead },
  ];
  const pattern = createPattern({ name: BEAT_PATTERN, bars: BEAT_BARS, channels });
  return {
    bpm: plan.bpm,
    swing: plan.swing,
    key: keyName(key),
    master: DEFAULT_MASTER,
    channels,
    patterns: [
      {
        ...pattern,
        hits: Object.fromEntries(voices.map(({ role, channel }) => [channel.id, plan.steps[role]])),
        notes: {
          [BASS_CHANNEL]: notes.bass,
          [CHORDS_CHANNEL]: notes.chords,
          [MELODY_CHANNEL]: melody?.notes ?? notes.lead,
        },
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
