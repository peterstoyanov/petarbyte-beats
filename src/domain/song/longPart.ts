import type { ChannelId } from './ids';
import { requirePatternName } from './ids';
import { STEPS_PER_BAR, type BarCount, type Steps } from './limits';
import type { Note, Pattern } from './types';

/** The longest pattern the studio has, so a long part is cut into as few patterns as it can be. */
const LONGEST_PATTERN_BARS = 8;
/** The bar counts a shorter last pattern can round up to. */
const LAST_PATTERN_BARS = [1, 2, 3, 4, 6, 8] as const satisfies readonly BarCount[];

/** A part longer than a pattern, as the patterns that play it one after another. */
export type LongPart = {
  readonly patterns: readonly [Pattern, ...Pattern[]];
  /** The first step of each pattern, counted from the start of the part. */
  readonly patternStarts: readonly Steps[];
};

type LongPartSpec = {
  /** The channel the notes play on. */
  readonly channelId: ChannelId;
  /** The notes, their steps counted from the start of the part. */
  readonly notes: readonly Note[];
  /** How many bars the part lasts; at least one. */
  readonly bars: number;
};

/**
 * Cuts a part of one channel into patterns of up to eight bars, to play in order, as a theme of
 * the classics or a take played on the keys becomes a song. A note that runs on into the next
 * pattern is cut in two.
 */
export const longPartOf = ({ channelId, notes, bars }: LongPartSpec): LongPart => {
  const lengths = patternLengths(Math.max(1, bars));
  const patternStarts = lengths.map((_, index) =>
    lengths.slice(0, index).reduce((sum, length) => sum + length * STEPS_PER_BAR, 0),
  );
  const patterns = lengths.map((length, index) =>
    patternOf({ channelId, bars: length, index, start: patternStarts[index] ?? 0, notes }),
  );
  const [first, ...rest] = patterns;
  if (first === undefined) throw new RangeError('A part has at least one bar.');
  return { patterns: [first, ...rest], patternStarts };
};

/** Eight bars a pattern, and the bars left over rounded up to a length the studio has. */
const patternLengths = (bars: number): BarCount[] => {
  const lengths: BarCount[] = [];
  for (let left = bars; left > 0; left -= LONGEST_PATTERN_BARS) {
    lengths.push(LAST_PATTERN_BARS.find((count) => count >= left) ?? LONGEST_PATTERN_BARS);
  }
  return lengths;
};

type PatternSpec = {
  readonly channelId: ChannelId;
  readonly bars: BarCount;
  readonly index: number;
  /** Its first step, counted from the start of the part. */
  readonly start: Steps;
  readonly notes: readonly Note[];
};

/** The notes of the part a pattern holds, their steps counted from the pattern's start. */
const patternOf = ({ channelId, bars, index, start, notes }: PatternSpec): Pattern => {
  const end = start + bars * STEPS_PER_BAR;
  const inPattern = notes.flatMap((note) => {
    const from = Math.max(note.step, start);
    const to = Math.min(note.step + note.length, end);
    return to > from ? [{ ...note, step: from - start, length: to - from }] : [];
  });
  return {
    name: requirePatternName(`part${index + 1}`),
    bars,
    hits: {},
    notes: { [channelId]: inPattern },
  };
};
