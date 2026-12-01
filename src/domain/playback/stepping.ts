import type { PatternName } from '../song/ids';
import type { Steps } from '../song/limits';

/** A step of a named pattern: the one playing, stepped to, or to record on. */
export type PatternStep = {
  readonly patternName: PatternName;
  readonly step: Steps;
};

/**
 * The step one move away in a pattern of `steps` steps, going round at either end, as the web
 * studio's step by step does. With no step yet, forward starts at the first and back at the last.
 */
export const steppedTo = (from: Steps | undefined, move: 1 | -1, steps: Steps): Steps => {
  if (from === undefined) return move > 0 ? 0 : steps - 1;
  return (from + move + steps) % steps;
};

type SoundingStep = {
  /** The step sounding, and when it began, in seconds on the audio clock. */
  readonly step: Steps;
  readonly startedAt: number;
  readonly now: number;
  readonly stepSeconds: number;
  /** How many steps the pattern has, so the last step rounds to the first. */
  readonly steps: Steps;
};

/**
 * The step a note played now is recorded on: the step sounding, or the next one once it is more
 * than half over, as the web studio rounds what is played on the computer keyboard.
 */
export const nearestStep = ({ step, startedAt, now, stepSeconds, steps }: SoundingStep): Steps => {
  const isPastHalf = now - startedAt > stepSeconds / 2;
  return isPastHalf ? (step + 1) % steps : step;
};
