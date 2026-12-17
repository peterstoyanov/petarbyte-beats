import type { TakeRole } from '@/domain/recording/guidedTakes';
import type { Range } from '@/domain/song/limits';
import type { InstrumentId } from '@/domain/sounds/catalog';

/** The styles a beat of recorded sounds is made in. */
export const BEAT_STYLE_IDS = ['boomBap', 'trap', 'house', 'dembow', 'lofi', 'drill'] as const;

export type BeatStyleId = (typeof BEAT_STYLE_IDS)[number];

/** A bar of one sound, written as the code writes drum steps: x a hit, X a loud one, . a rest. */
type Bar = string;

type BeatStyle = {
  /** As the screen names it. */
  readonly name: string;
  readonly bpm: Range;
  /** In percent, as the song's swing. */
  readonly swing: Range;
  /** The bars each sound can play, one picked for each beat. */
  readonly grooves: Readonly<Record<TakeRole, readonly [Bar, ...Bar[]]>>;
  /** How likely a quiet extra hit is on each rest of a sound, from 0 to 1. */
  readonly ghosts: Readonly<Record<TakeRole, number>>;
  /** The last beat of the loop, played by the snap or the tick to lead back to the top. */
  readonly fills: readonly [Bar, ...Bar[]];
  /** Semitones each sound can be tuned up or down by, so the same takes sound new. */
  readonly tuning: Readonly<Record<TakeRole, Range>>;
  /** The bass, the chords and the lead that play over the drums, so a beat is a whole song. */
  readonly parts: BeatParts;
};

/**
 * The chords a beat plays in turn, each as the degree of the key it is built on: 0 is the key's
 * own chord. Two or four chords share the loop evenly.
 */
export type Progression = readonly [number, number] | readonly [number, number, number, number];

/** How one part plays: a sound, its bars, and the longest a note of it lasts, in steps. */
type Part<Rhythm> = {
  readonly sound: InstrumentId;
  readonly rhythm: Rhythm;
  readonly hold: number;
};

export type BeatParts = {
  readonly scale: 'major' | 'minor';
  readonly progressions: readonly [Progression, ...Progression[]];
  /** The bass plays the root of each chord, on the kick or on bars of its own. */
  readonly bass: Part<'kick' | readonly [Bar, ...Bar[]]>;
  readonly chords: Part<readonly [Bar, ...Bar[]]> & { readonly hasSeventh: boolean };
  /** Also what plays a tune hummed or whistled over the beat, in place of its own. */
  readonly lead: Part<readonly [Bar, ...Bar[]]>;
};

/** A chord held through the bar. */
const HELD = 'X...............';

const EVEN_TUNING = {
  low: { min: -3, max: 0 },
  snap: { min: -1, max: 2 },
  tick: { min: 0, max: 3 },
} as const satisfies Record<TakeRole, Range>;

/**
 * How each style plays the three sounds. The bars are the grooves the styles are known by, so a
 * beat made of anything at all still sounds like one of them.
 */
export const BEAT_STYLES = {
  boomBap: {
    name: 'Boom bap',
    bpm: { min: 86, max: 96 },
    swing: { min: 15, max: 30 },
    grooves: {
      low: ['X.....x...X.....', 'X......xx.X.....', 'X.....x.x.....x.', 'X..x......X..x..'],
      snap: ['....X.......X...', '....X.......X..x', '....X..x....X...'],
      tick: ['x.x.x.x.x.x.x.x.', 'x.xxx.x.x.xxx.x.', 'x.x.x.x.x.x.xxx.'],
    },
    ghosts: { low: 0.04, snap: 0.05, tick: 0.08 },
    fills: ['x.xx', '.xxx', 'X.x.'],
    tuning: EVEN_TUNING,
    parts: {
      scale: 'minor',
      progressions: [
        [0, 5],
        [0, 3],
        [0, 3, 5, 4],
        [5, 4, 0, 0],
      ],
      bass: { sound: 'upright', rhythm: 'kick', hold: 6 },
      chords: {
        sound: 'piano',
        rhythm: ['X.........x.....', 'X.......x.......', HELD],
        hold: 10,
        hasSeventh: true,
      },
      lead: { sound: 'epiano', rhythm: ['x..x..x.....x...', '..x.x.x...x.....'], hold: 3 },
    },
  },
  trap: {
    name: 'Trap',
    bpm: { min: 130, max: 150 },
    swing: { min: 0, max: 5 },
    grooves: {
      low: ['X......X..X.....', 'X.....X...X..x..', 'X..X......X.....', 'X.......X.X...x.'],
      snap: ['........X.......', '........X......x', '........X...x...'],
      tick: ['x.x.x.x.x.x.x.x.', 'x.x.x.xxx.x.x.x.', 'xxx.x.x.xxx.x.x.', 'x.x.xxxxx.x.x.x.'],
    },
    ghosts: { low: 0.03, snap: 0, tick: 0.1 },
    fills: ['xxxx', 'XxXx', 'x.xx'],
    tuning: { low: { min: -5, max: -1 }, snap: { min: 0, max: 2 }, tick: { min: 1, max: 4 } },
    parts: {
      scale: 'minor',
      progressions: [
        [0, 5],
        [0, 6],
        [0, 3, 5, 6],
        [0, 0, 5, 4],
      ],
      bass: { sound: 'bass808', rhythm: 'kick', hold: 12 },
      chords: { sound: 'pad', rhythm: [HELD], hold: 16, hasSeventh: false },
      lead: {
        sound: 'bell',
        rhythm: ['x..x..x...x.x...', 'x...x..x..x..x..', 'x.x...x.x...x...'],
        hold: 3,
      },
    },
  },
  house: {
    name: 'House',
    bpm: { min: 120, max: 126 },
    swing: { min: 0, max: 15 },
    grooves: {
      low: ['X...X...X...X...'],
      snap: ['....X.......X...', '....X.......X..x', '....X...x...X...'],
      tick: ['..x...x...x...x.', '..X...X...X...X.', 'x.X.x.X.x.X.x.X.'],
    },
    ghosts: { low: 0, snap: 0.03, tick: 0.06 },
    fills: ['x.xx', '.x.x'],
    tuning: EVEN_TUNING,
    parts: {
      scale: 'minor',
      progressions: [
        [0, 5, 3, 4],
        [0, 3],
        [0, 6, 5, 6],
      ],
      bass: { sound: 'synthbass', rhythm: ['..X...X...X...X.', '..X..xX...X..xX.'], hold: 2 },
      chords: {
        sound: 'organ',
        rhythm: ['..X..x....X..x..', 'X..x..x...x..x..'],
        hold: 2,
        hasSeventh: true,
      },
      lead: { sound: 'pluck', rhythm: ['x..x..x.x..x..x.', 'x.x...x...x.x...'], hold: 2 },
    },
  },
  dembow: {
    name: 'Dembow',
    bpm: { min: 90, max: 100 },
    swing: { min: 0, max: 0 },
    grooves: {
      low: ['X...X...X...X...', 'X...X...X...X.x.'],
      snap: ['...x..x....x..x.', '...X..x....X..x.'],
      tick: ['x.x.x.x.x.x.x.x.', '..x...x...x...x.', 'x.xxx.x.x.xxx.x.'],
    },
    ghosts: { low: 0, snap: 0.02, tick: 0.05 },
    fills: ['.xxx', 'x.xx'],
    tuning: EVEN_TUNING,
    parts: {
      scale: 'minor',
      progressions: [
        [0, 5, 2, 6],
        [0, 3, 4, 0],
        [0, 6],
      ],
      bass: { sound: 'synthbass', rhythm: 'kick', hold: 3 },
      chords: { sound: 'guitar', rhythm: ['X..x..x.X..x..x.'], hold: 3, hasSeventh: false },
      lead: { sound: 'marimba', rhythm: ['x.x..x.x..x.x...', 'x..x..x.x.x.....'], hold: 2 },
    },
  },
  lofi: {
    name: 'Lo-fi',
    bpm: { min: 70, max: 85 },
    swing: { min: 30, max: 45 },
    grooves: {
      low: ['X......x..X.....', 'X.....x...x.....', 'X.......xX......'],
      snap: ['....X.......X...', '....X......xX...'],
      tick: ['x.x.x.x.x.x.x.x.', 'x...x.x.x...x.x.', 'x.x.x.xxx.x.x.x.'],
    },
    ghosts: { low: 0.04, snap: 0.06, tick: 0.1 },
    fills: ['x.x.', '..xx'],
    tuning: { low: { min: -4, max: -1 }, snap: { min: -2, max: 0 }, tick: { min: -1, max: 1 } },
    parts: {
      scale: 'major',
      progressions: [
        [1, 4, 0, 5],
        [3, 2, 1, 4],
        [0, 5, 3, 4],
        [3, 0],
      ],
      bass: { sound: 'upright', rhythm: 'kick', hold: 6 },
      chords: {
        sound: 'epiano',
        rhythm: [HELD, 'X.........x.....'],
        hold: 12,
        hasSeventh: true,
      },
      lead: { sound: 'flute', rhythm: ['x...x.x.....x...', '..x.x...x.x.....'], hold: 4 },
    },
  },
  drill: {
    name: 'Drill',
    bpm: { min: 138, max: 145 },
    swing: { min: 0, max: 5 },
    grooves: {
      low: ['X.....X.....x...', 'X..x......X..x..', 'X.....x...X...x.'],
      snap: ['........X.......', '........X..x....'],
      tick: ['x..x..x.x..x..x.', 'x..x..x..x..x.x.', 'x..x..xxx..x..x.'],
    },
    ghosts: { low: 0.02, snap: 0.04, tick: 0.06 },
    fills: ['x.xx', 'xxx.'],
    tuning: { low: { min: -5, max: -2 }, snap: { min: 0, max: 2 }, tick: { min: 0, max: 3 } },
    parts: {
      scale: 'minor',
      progressions: [
        [0, 5],
        [0, 3, 5, 4],
        [0, 6, 5, 4],
      ],
      bass: { sound: 'bass808', rhythm: 'kick', hold: 10 },
      chords: { sound: 'choir', rhythm: [HELD], hold: 16, hasSeventh: false },
      lead: { sound: 'strings', rhythm: ['x.x.....x.x.x...', 'x..x..x.....x...'], hold: 3 },
    },
  },
} as const satisfies Record<BeatStyleId, BeatStyle>;

export const isBeatStyleId = (value: unknown): value is BeatStyleId =>
  typeof value === 'string' && BEAT_STYLE_IDS.some((id) => id === value);
