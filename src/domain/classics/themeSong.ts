import { createInstrumentChannel } from '@/domain/song/channels';
import { DEFAULT_MASTER, DEFAULT_VELOCITY } from '@/domain/song/defaults';
import { requireChannelId, requirePatternName } from '@/domain/song/ids';
import { SONG_LIMITS, STEPS_PER_BAR, type BarCount, type Steps } from '@/domain/song/limits';
import type { Note, Pattern, Song } from '@/domain/song/types';

import type { ClassicTheme } from './classics';
import { keyName } from './keySignature';
import { melodyTicks, TICKS_PER_WHOLE } from './melody';

/** The ticks of a sixteenth, the studio's step, and of a thirty-second, half of one. */
const SIXTEENTH_TICKS = TICKS_PER_WHOLE / 16;
const THIRTY_SECOND_TICKS = TICKS_PER_WHOLE / 32;
/** The longest pattern the studio has, so a theme is cut into as few patterns as it can be. */
const LONGEST_PATTERN_BARS = 8;
/** The bar counts a shorter last pattern can round up to. */
const LAST_PATTERN_BARS = [1, 2, 3, 4, 6, 8] as const satisfies readonly BarCount[];

export const THEME_CHANNEL = requireChannelId('theme');

/** A theme as a studio song, and where each of its notes plays. */
export type ThemeSong = {
  readonly song: Song;
  /** How many ticks of the theme one step of the song holds: a sixteenth or a thirty-second. */
  readonly stepTicks: number;
  /** The first step of each pattern, counted from the start of the song. */
  readonly patternStarts: readonly Steps[];
  /** The step the theme's last note ends on; the silent bar after it fills the song out. */
  readonly endStep: Steps;
};

/**
 * The theme as a song the studio plays and edits: one channel on the theme's instrument, its notes
 * on the step grid, cut into patterns of up to eight bars played in order. The studio's step is a
 * sixteenth, so a theme with thirty-seconds plays every step as one, at twice the tempo, which
 * keeps its speed as far as the studio's fastest tempo allows.
 */
export const themeSong = (theme: ClassicTheme): ThemeSong => {
  const hasThirtySeconds = theme.melody.some(
    (note) => note.start % SIXTEENTH_TICKS !== 0 || note.ticks % SIXTEENTH_TICKS !== 0,
  );
  const stepTicks = hasThirtySeconds ? THIRTY_SECOND_TICKS : SIXTEENTH_TICKS;
  const bpm = Math.min(SONG_LIMITS.bpm.max, hasThirtySeconds ? theme.bpm * 2 : theme.bpm);
  const totalSteps = melodyTicks(theme.melody) / stepTicks;
  // A silent bar at the end lets the last note ring out before the song would start again.
  const lengths = patternLengths(Math.ceil(totalSteps / STEPS_PER_BAR) + 1);
  const patternStarts = lengths.map((_, index) =>
    lengths.slice(0, index).reduce((sum, bars) => sum + bars * STEPS_PER_BAR, 0),
  );
  const notes = theme.sounding.map((note): Note => ({
    step: note.start / stepTicks,
    length: note.ticks / stepTicks,
    midi: note.midi,
    velocity: DEFAULT_VELOCITY,
  }));
  const patterns = lengths.map((bars, index) =>
    patternOf({ bars, index, start: patternStarts[index] ?? 0, notes }),
  );
  const [first, ...rest] = patterns;
  if (first === undefined) throw new RangeError(`The theme ${theme.id} has no notes.`);
  return {
    stepTicks,
    patternStarts,
    endStep: totalSteps,
    song: {
      bpm,
      swing: 0,
      key: keyName(theme.key),
      master: DEFAULT_MASTER,
      channels: [createInstrumentChannel(THEME_CHANNEL, theme.instrument)],
      patterns: [first, ...rest],
      arrangement: patterns.map((pattern) => pattern.name),
    },
  };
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
  readonly bars: BarCount;
  readonly index: number;
  /** Its first step, counted from the start of the song. */
  readonly start: Steps;
  readonly notes: readonly Note[];
};

/** The part of the theme a pattern holds; a note that runs on into the next is cut in two. */
const patternOf = ({ bars, index, start, notes }: PatternSpec): Pattern => {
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
    notes: { [THEME_CHANNEL]: inPattern },
  };
};

/**
 * The sounding note playing at a step of the song, by its place in the theme, or undefined in a
 * rest. The song plays its patterns in order, so the step is the pattern's start plus its step.
 */
export const soundingIndexAt = (
  { song, stepTicks, patternStarts }: ThemeSong,
  theme: ClassicTheme,
  slot: number,
  step: Steps,
): number | undefined => {
  const pattern = song.patterns[slot];
  if (pattern === undefined) return undefined;
  const tick = ((patternStarts[slot] ?? 0) + step) * stepTicks;
  const index = theme.sounding.findIndex(
    (note) => tick >= note.start && tick < note.start + note.ticks,
  );
  return index === -1 ? undefined : index;
};
