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
  /** What plays a tune hummed or whistled over the beat. */
  readonly lead: InstrumentId;
};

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
    lead: 'epiano',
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
    lead: 'bell',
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
    lead: 'pluck',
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
    lead: 'marimba',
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
    lead: 'flute',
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
    lead: 'strings',
  },
} as const satisfies Record<BeatStyleId, BeatStyle>;

export const isBeatStyleId = (value: unknown): value is BeatStyleId =>
  typeof value === 'string' && BEAT_STYLE_IDS.some((id) => id === value);
