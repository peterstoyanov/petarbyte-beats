import type { ClassicTheme } from '@/domain/classics/classics';
import { isWhiteKey } from '@/domain/classics/keyGame';
import { TICKS_PER_QUARTER } from '@/domain/classics/melody';
import type { MidiNote } from '@/domain/music/notes';

const SECONDS_PER_MINUTE = 60;

/** How fast a theme is played along: slower to learn it, at its own tempo to perform it. */
export const SPEEDS = [0.5, 0.75, 1] as const;
export type Speed = (typeof SPEEDS)[number];

export const isSpeed = (value: number): value is Speed => SPEEDS.some((speed) => speed === value);

/** A note to play, in seconds from the first beat. */
export type ChartNote = {
  /** Its place in the theme's sounding notes, which names it in the results. */
  readonly index: number;
  readonly midi: MidiNote;
  readonly start: number;
  readonly seconds: number;
};

/** A theme laid out in time for playing along, at one speed. */
export type Chart = {
  readonly notes: readonly ChartNote[];
  /** When the last note ends. */
  readonly seconds: number;
  /** A beat, for the count-in. */
  readonly beatSeconds: number;
  /** How many beats are counted in before the first note: a bar. */
  readonly countInBeats: number;
  readonly lowest: MidiNote;
  readonly highest: MidiNote;
};

/**
 * A theme as notes in time, at a speed: each note from when it is struck for as long as it sounds,
 * at the theme's tempo slowed by the speed. A bar is counted in first, in the theme's own beat.
 */
export const chartOf = (theme: ClassicTheme, speed: Speed): Chart => {
  const secondsPerTick = SECONDS_PER_MINUTE / theme.bpm / TICKS_PER_QUARTER / speed;
  const notes = theme.sounding.map((note, index): ChartNote => ({
    index,
    midi: note.midi,
    start: note.start * secondsPerTick,
    seconds: note.ticks * secondsPerTick,
  }));
  const midis = notes.map((note) => note.midi);
  const [beats, unit] = theme.time;
  return {
    notes,
    seconds: Math.max(0, ...notes.map((note) => note.start + note.seconds)),
    beatSeconds: (TICKS_PER_QUARTER * 4 * secondsPerTick) / unit,
    countInBeats: beats,
    lowest: Math.min(...midis),
    highest: Math.max(...midis),
  };
};

/** The keys a chart is played on: its notes and a white key to spare on each side. */
export const keysOfChart = (
  chart: Chart,
  fewestWhites: number,
): { lowest: MidiNote; whiteCount: number } => {
  let lowest = chart.lowest - 1;
  while (!isWhiteKey(lowest)) lowest--;
  let highest = chart.highest + 1;
  while (!isWhiteKey(highest)) highest++;
  let whiteCount = 0;
  for (let midi = lowest; midi <= highest; midi++) if (isWhiteKey(midi)) whiteCount++;
  // Room to spare is shared out on both sides, the lower side first.
  for (let spare = fewestWhites - whiteCount; spare > 0; spare--) {
    if (spare % 2 === 0) {
      do lowest--;
      while (!isWhiteKey(lowest));
    }
    whiteCount++;
  }
  return { lowest, whiteCount };
};
