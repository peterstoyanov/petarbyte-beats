/**
 * Taps further back than this are forgotten, so a new round of tapping starts afresh. As in the
 * web studio; three taps within it reach 48 BPM at the slowest, below which the tempo is typed.
 */
const TAP_MEMORY_MS = 2500;
/** A tempo needs this many taps: two intervals to average. */
const TAPS_FOR_A_TEMPO = 3;
const MS_PER_MINUTE = 60_000;

/** The times of the latest taps, in ms, oldest first. */
export type Taps = readonly number[];

/** The taps with one more, at a time in ms, forgetting those too long ago, as in the web studio. */
export const addTap = (taps: Taps, now: number): Taps => [
  ...taps.filter((tap) => now - tap < TAP_MEMORY_MS),
  now,
];

/** The tempo the taps beat, in BPM, once there are enough of them. */
export const tempoOfTaps = (taps: Taps): number | undefined => {
  const first = taps[0];
  const last = taps.at(-1);
  if (taps.length < TAPS_FOR_A_TEMPO || first === undefined || last === undefined) return undefined;
  const averageInterval = (last - first) / (taps.length - 1);
  return MS_PER_MINUTE / averageInterval;
};
