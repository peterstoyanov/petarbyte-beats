import type { PatternName } from '@/domain/song/ids';
import type { Steps } from '@/domain/song/limits';

/** A step of a named pattern: the one playing, stepped to, or to record on. */
export type PatternStep = {
  readonly patternName: PatternName;
  readonly step: Steps;
};

/** A move of step by step: one step forward or one back. */
export type StepMove = 1 | -1;

/**
 * The step one move away in a pattern of `steps` steps, going round at either end, as the web
 * studio's step by step does. With no step yet, forward starts at the first and back at the last.
 */
export const steppedTo = (from: Steps | undefined, move: StepMove, steps: Steps): Steps => {
  if (from === undefined) return move > 0 ? 0 : steps - 1;
  return (from + move + steps) % steps;
};

/** A step of a pattern and when it sounds, in seconds on the audio clock, swing included. */
export type TimedStep = PatternStep & {
  readonly time: number;
};

/**
 * The step a note played now is recorded on: whichever is nearer in time, the step sounding or
 * the next one, as the web studio rounds what is played on the computer keyboard. The next step
 * is the one that really comes next, in the next pattern of the song or late by its swing.
 */
export const nearestStep = (
  sounding: TimedStep | undefined,
  next: TimedStep,
  now: number,
): PatternStep => {
  const isNextNearer = sounding === undefined || next.time - now < now - sounding.time;
  const { patternName, step } = isNextNearer ? next : sounding;
  return { patternName, step };
};
