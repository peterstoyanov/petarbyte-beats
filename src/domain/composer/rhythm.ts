import { fitDrumSteps } from '@/domain/song/drumSteps';
import { STEPS_PER_BAR } from '@/domain/song/limits';
import type { DrumStep } from '@/domain/song/types';

/** A bar of one part, written as the code writes drum steps: x a hit, X a loud one, . a rest. */
export type Bar = string;

/** A part's bars to pick from: there is always at least one. */
export type Bars = readonly [Bar, ...Bar[]];

/** One hit of a part: where it is and how loud. */
export type Hit = {
  readonly step: number;
  readonly loudness: Exclude<DrumStep, 0>;
};

/** A bar as its sixteen steps. A shorter bar that fits evenly is repeated, as the code reads it. */
export const stepsOf = (bar: Bar): DrumStep[] => fitDrumSteps(bar, STEPS_PER_BAR);

/**
 * Hits spread as evenly as they go over a number of steps: the Euclidean rhythm E(pulses, steps)
 * that so much of the world's music is built on. E(3, 8) is the tresillo, `x..x..x.`, E(4, 16)
 * four on the floor and E(5, 16) the bossa nova's bell. The rotation starts it that many steps
 * later, wrapping round.
 */
export const euclid = (pulses: number, steps: number, rotation = 0): DrumStep[] =>
  Array.from({ length: steps }, (_, index) => {
    const at = mod(index - rotation, steps);
    return (at * pulses) % steps < pulses ? 1 : 0;
  });

/** A Euclidean rhythm written as a bar, for the parts of a genre to play. */
export const euclidBar = (pulses: number, steps: number, rotation = 0): Bar =>
  euclid(pulses, steps, rotation)
    .map((step) => (step === 0 ? '.' : 'x'))
    .join('');

/** A bar played some number of times in a row. */
export const repeatBar = (bar: readonly DrumStep[], times: number): DrumStep[] =>
  Array.from({ length: times }, () => bar).flat();

/**
 * The hits, with one added at the start of every span of steps that has none, as loud as given:
 * a chord or a bass note may come late in its span, but no chord goes by unplayed.
 */
export const withHitInEverySpan = (
  hits: readonly Hit[],
  span: number,
  total: number,
  loudness: Hit['loudness'],
): Hit[] => {
  const spans = Array.from({ length: Math.round(total / span) }, (_, index) => index * span);
  const missing = spans
    .filter((start) => !hits.some((hit) => hit.step >= start && hit.step < start + span))
    .map((step): Hit => ({ step, loudness }));
  return [...hits, ...missing].sort((a, b) => a.step - b.step);
};

/** The hits among some steps, in order. */
export const hitsOf = (steps: readonly DrumStep[]): Hit[] =>
  steps.flatMap((loudness, step) => (loudness === 0 ? [] : [{ step, loudness }]));

export const mod = (value: number, divisor: number): number =>
  ((value % divisor) + divisor) % divisor;
